/**
	* @name Ｔｅｘｔ Normalizer
	* @author .bryer.
	* @description Normalizes fullwidth Unicode in the focused Discord message editor.
	* @version 1.2.0
*/

/* Basicaly trnasform texts like this "Ｂａｃｋｇｒｏｕｎｄ" into "Background"
*  while keeping all format, markdowns, emotes & etc.                     */

// O seletor fica fora da classe porque é só uma lista de atributos; nao depende de configuração nenhuma.
const DISCORD_EDITOR_SELECTOR = [
    '[data-slate-editor="true"]',
    '[role="textbox"][contenteditable="true"]',
    '[contenteditable="true"]',
    "textarea",
    'input[type="text"]',
    "input:not([type])"
].join(",");

const EditorSelector = "textarea,input[type='text'],input:not([type])";
const DepthLimit = 50;

function isSupported(Editor) {
    // Caso seja campo desabilitado ou de somente leitura
    if (!(Editor instanceof HTMLElement)) return false;
    if (Editor.matches(EditorSelector)) {
        return !Editor.disabled && !Editor.readOnly;
	}
	return Editor.isContentEditable || Editor.getAttribute("contenteditable") === "true" || Editor.getAttribute("data-slate-editor") === "true";
}

function findEditor(target) {
    // O foco pode cair num span ou num nó de texto dentro do composer ao invez do editor em si.
    let tNode = target;
    if (tNode instanceof Text) {
        tNode = tNode.parentElement;
	}
    if (!(tNode instanceof Element)) return null;
    const Composer = tNode.closest(DISCORD_EDITOR_SELECTOR);
    if (Composer && isSupported(Composer)) return Composer;
    const selection = window.getSelection?.();
    const sNode = selection?.anchorNode;
    if (sNode) {
        const parent = sNode.nodeType === Node.TEXT_NODE
		? sNode.parentElement
		: sNode;
        const selectedEditor = parent?.closest?.(DISCORD_EDITOR_SELECTOR);
        if (selectedEditor && isSupported(selectedEditor)) return selectedEditor;
	}
	return null;
}

function NormalizeText(character) {
    // Referente a aquele vão enorme entre as palavras. Aqui ele é normalizado e vira espaço normal.
    const CharCode = character.charCodeAt(0);
    if (CharCode === 0x3000) return " ";
    // Faixa Fullwidth correspondente ao ASCII comum.
    if (CharCode >= 0xFF01 && CharCode <= 0xFF5E) {
        return String.fromCharCode(CharCode - 0xFEE0);
	}
	return character;
}

function NormalizeContent(MsgTxt) {
    // Contagem junto com a conversão pra mostrar quantos caracteres realmente mudaram.
    let CleanTxt = "";
    let Replaces = 0;
    const runs = [];
    let rCurrent = null;
	
    for (let offset = 0; offset < MsgTxt.length;) {
        const original = String.fromCharCode(MsgTxt.charCodeAt(offset));
        const replacement = NormalizeText(original);
        CleanTxt += replacement;
		if (replacement !== original) {
            Replaces++;
            if (!rCurrent) rCurrent = {offset, oldText: "", newText: ""};
            rCurrent.oldText += original;
            rCurrent.newText += replacement;
			} else if (rCurrent) {
            runs.push(rCurrent);
            rCurrent = null;
		}
        offset += original.length;
	}
	
    if (rCurrent) runs.push(rCurrent);
    return {text: CleanTxt, count: Replaces, runs};
}

function FindSlate(Editor) {
    // Essa parte é a mais dependente dos detalhes internos do Discord. Busca o editor real na árvore React,
    // mas coloquei um limite intencional na subida pra nao ficar percorrendo a árvore inteira sem necessidade.
    let currentElement = Editor;
	
    while (currentElement && currentElement !== document.body) {
        const ReactKey = Object.keys(currentElement).find(key =>
            key.startsWith("__reactFiber$") ||
            key.startsWith("__reactInternalInstance$")
		);
		
        if (ReactKey) {
            let fCurrent = currentElement[ReactKey];
            let Depth = 0;
			
            while (fCurrent && Depth < DepthLimit) {
                const Props = fCurrent.memoizedProps || fCurrent.pendingProps || {};
                const State = fCurrent.stateNode;
                const Editors = [
				Props.editor,Props.slateEditor,State?.editor,State?.props?.editor];
                for (const slateEditor of Editors) {
                    if (
                        slateEditor &&
                        Array.isArray(slateEditor.children) && typeof slateEditor.apply === "function") {return slateEditor;
					}
				}
                fCurrent = fCurrent.return;
                Depth++;
			}
		}
        currentElement = currentElement.parentElement;
	}
	return null;
}

function readSlate(nSlate, parentPath = [], leaves = []) {
    // Slate guarda o texto em folhas, cada uma com seu caminho, assim a troca preserva os blocos
    // e a formatação que estiver em volta, em vez de transformar tudo numa string só.
    if (!Array.isArray(nSlate)) return leaves;
	
    nSlate.forEach((slateNode, index) => {
        if (!slateNode || typeof slateNode !== "object") return;
		
        const Path = [...parentPath, index];
        if (typeof slateNode.text === "string") {
            leaves.push({path: Path, text: slateNode.text});
            return;
		}
        if (Array.isArray(slateNode.children)) {
            readSlate(slateNode.children, Path, leaves);
		}
	});
	return leaves;
}

function bSlateChanges(slateText) {
    // Caracteres vizinhos que precisam mudar são agrupados; fica menos operaçao do que substituir um por um.
    // Esses caracteres ocupam uma unidade UTF-16 cada. Assim os offsets continuam certinhos
    // depois da troca, sem precisar recalcular a posiçao de cada trecho.
    const normalized = NormalizeContent(slateText);
    return {runs: normalized.runs, count: normalized.count};
}

module.exports = class TextNormalizer {
    constructor() {
        this.name = "TextNormalizer";
        this.defaults = {
            keybind: ["Control", "Shift", "U"]
		};
        this.settings = {...this.defaults};
        this.kPressed = this.kPressed.bind(this);
	}
    start() {
        // 
        // o plugin nao precisa observar a tela nem injetar nada no composer, entao só o atalho alvo é carregado.
        try {
            const saved = BdApi.Data.load(this.name, "settings");
            this.settings = {...this.defaults, ...(saved || {})};
			} catch (_) {
            this.settings = {...this.defaults};
		}
        if (!Array.isArray(this.settings.keybind)) {
            this.settings.keybind = [...this.defaults.keybind];
		}
		
        // Listener fica em captura pra pegar o atalho antes do Discord.
        document.addEventListener("keydown", this.kPressed, true);
	}
    stop() {
        // Retira o listener ao desativar porque senao o atalho continua
        // respondendo mesmo depois de desligar o plugin.
        document.removeEventListener("keydown", this.kPressed, true);
	}
    save() {
        BdApi.Data.save(this.name, "settings", this.settings);
	}
	getSettingsPanel() {
		const React = BdApi.React;
		const {SettingItem, KeybindInput} = BdApi.Components;
		// Necessario pra pegar os dados da instancia
		const {settings, name} = this;
		return React.createElement(SettingItem,
			{
				id: "keybind",
				name: "Normalize text keybind",
				note: "Use while a Discord message or edit field is focused. Default: Ctrl + Shift + U."
			},
			React.createElement(KeybindInput, {value: settings.keybind, max: 5, clearable: true,
				onChange: value => {settings.keybind = Array.isArray(value) ? value : [];
					BdApi.Data.save(name, "settings", settings);
				}
			})
		);
	}
    mShortcut(event) {
        // Todo o conjunto inteiro de teclas é comparado pra q Ctrl+Shift+U por exemplo nao dispare ao pegar só Ctrl+U, por exemplo.
        const configuredKeys = this.settings.keybind || [];
        if (configuredKeys.length === 0) return false;
		
        const pressed = new Set();
        if (event.ctrlKey) pressed.add("Control");
        if (event.altKey) pressed.add("Alt");
        if (event.shiftKey) pressed.add("Shift");
        if (event.metaKey) pressed.add("Meta");
		if (event.key && !["Control", "Alt", "Shift", "Meta", "OS"].includes(event.key)) {
            pressed.add(event.key.length === 1 ? event.key.toUpperCase() : event.key);
		}
		
        const expected = new Set(configuredKeys.map(key => {
            if (key === "Ctrl") return "Control";
            if (key === "Cmd" || key === "Command") return "Meta";
            return typeof key === "string" && key.length === 1 ? key.toUpperCase() : key;
		}));
        return pressed.size === expected.size &&
		[...expected].every(key => pressed.has(key));
	}
    kPressed(event) {
        // Composiçao IME e repetição de tecla ficam de fora intencionalmente; nesses casos o atalho poderia atrapalhar a digitação.
        if (event.defaultPrevented || event.repeat || event.isComposing) return;
        if (!this.mShortcut(event)) return;
		
        const messageEditor = findEditor(event.target) ||
		findEditor(document.activeElement);
		
        if (!messageEditor) return;
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        this.NormalizeMsg(messageEditor);
	}
    aSlateChanges(editor) {
        // Aqui sim a alteração passa pela API do Slate. É isso que atualiza o estado que o Discord usa pra enviar.
        if (!editor || !Array.isArray(editor.children) || typeof editor.apply !== "function") {
            return {ok: false, reason: "Unsupported Slate editor instance."};
		}
        const textLeaves = readSlate(editor.children);
        const pEdits = [];
        for (const leaf of textLeaves) {
            const textChanges = bSlateChanges(leaf.text);
            if (textChanges.count > 0) {
                pEdits.push({
                    path: leaf.path,
                    runs: textChanges.runs,
                    count: textChanges.count
				});
			}
		}
		
        const Changeds = pEdits.reduce((total, edit) => total + edit.count, 0);
        if (Changeds === 0) return {ok: true, count: 0};
		try {
            // Começa do final pro inicio intencionalmente,
            // Assim uma troca nao desloca a posiçao das proximas que ainda faltam.
			for (let i = pEdits.length - 1; i >= 0; i--) {
				const edit = pEdits[i];
				
				for (let j = edit.runs.length - 1; j >= 0; j--) {
					const run = edit.runs[j];
					
					editor.apply({
						type: "remove_text",
						path: edit.path,
						offset: run.offset,
						text: run.oldText
					});
					
					editor.apply({
						type: "insert_text",
						path: edit.path,
						offset: run.offset,
						text: run.newText
					});
				}
			}
            // Confere no proprio Slate, nao só no texto que aparece na tela.
            // Se ainda tiver sobrado algo, é avisado.
            const remaining = readSlate(editor.children)
			.reduce((sum, leaf) => sum + NormalizeContent(leaf.text).count, 0);
            if (remaining > 0) {
                return {ok: false, reason: "Discord's editor state still contains fullwidth characters after the update."};
			}
			
            return {ok: true, count: Changeds, method: "slate"};
			} catch (error) {
            console.error(`[${this.name}] Slate operation failed:`, error);
            return {ok: false, reason: "Discord rejected the Slate text operations."};
		}
	}
	rInputText(editor) {
        // Para input/textarea, é usado o setter nativo e depois avisa o framework com um evento de input.
        const oldValue = editor.value;
        const Result = NormalizeContent(oldValue);
        const Start = editor.Start;
        const End = editor.End;
        const Direction = editor.Direction;
		
        if (!Result.count) return {ok: true, count: 0};
        try {
            const prototype = editor.tagName === "TEXTAREA"
			? HTMLTextAreaElement.prototype
			: HTMLInputElement.prototype;
            const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
            if (setter) setter.call(editor, Result.text);
            else editor.value = Result.text;
            try {
                if (typeof Start === "number" && typeof End === "number") {editor.setSelectionRange(Start, End, Direction || "none");
					} else {editor.setSelectionRange(Result.text.length, Result.text.length);
				}
			} catch (_) {}
            editor.dispatchEvent(new InputEvent("input", {
                bubbles: true,
                composed: true,
                inputType: "insertReplacementText",
                data: Result.text
			}));
            return {ok: true, count: Result.count, method: "native-input"};
			} catch (error) {
            console.error(`[${this.name}] Native input replacement failed:`, error);
            return {ok: false, reason: "The text field rejected the replacement."};
		}
	}
    nFallback(editor) {
        // Esse caminho é só reserva. O importante é usar uma ação de edição real, sem editar o HTML à mão.
        const oldText = typeof editor.innerText === "string"
		? editor.innerText
		: editor.textContent || "";
        const Result = NormalizeContent(oldText);
		
        if (!Result.count) return {ok: true, count: 0};
        try {
            editor.focus({preventScroll: true});
			
            const selection = window.getSelection();
            if (!selection) {
                return {ok: false, reason: "The editor selection is unavailable."};
			}
			
            const range = document.createRange();
            range.selectNodeContents(editor);
            selection.removeAllRanges();
            selection.addRange(range);
            const Cleaned = document.execCommand("insertText", false, Result.text);
            const newText = typeof editor.innerText === "string"
			? editor.innerText
			: editor.textContent || "";
			
            if (Cleaned && NormalizeContent(newText).count === 0) {
                return {ok: true, count: Result.count, method: "native-contenteditable"};
			}
			
            return {ok: false, reason: "Discord did not accept the native text replacement; no visual-only fallback was used."};
			} catch (error) {
            console.error(`[${this.name}] Contenteditable replacement failed:`, error);
            return {ok: false, reason: "The contenteditable field rejected the replacement."};
		}
	}
    NormalizeMsg(editor) {
        // Primeiro é tentado o caminho específico do tipo de campo. Se nao der pra confirmar a troca, mostra um erro.
        if (!isSupported(editor)) {return this.toast("No supported message editor is focused.", "warning");
		}
		
        let result;
        if (editor.matches(EditorSelector)) {
            result = this.rInputText(editor);
			} else {
            const slateEditor = FindSlate(editor);
            if (slateEditor) {
                result = this.aSlateChanges(slateEditor);
				} else {
                // Se n tiver o Slate disponivel passa a usar o comando do navegador.
                // Evitei mexer direto nos nós do DOM pois isso pode só trocar o texto visualmente,
                // sem atualizar o estado interno que o Discord usa na hora de enviar.
                result = this.nFallback(editor);
			}
		}
		
        if (!result.ok) {
            this.toast(result.reason || "Could not update Discord's editor state.", "error");
            return;
		}
        if (!result.count) {
            this.toast("No fullwidth characters found.", "info");
            return;
		}
        this.toast(
            `Normalized ${result.count} character${result.count === 1 ? "" : "s"}.`,
            "success"
		);
	}
    toast(message, type = "info") {
        // O aviso é útil principalmente quando o Discord muda algo interno e o plugin nao consegue aplicar a operação.
        try {
            BdApi.UI.showToast(message, {type});
			} catch (_) {
            console.info(`[${this.name}] ${message}`);
		}
	}
};
