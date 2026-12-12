<div align="center">

# Ｔｅｘｔ Normalizer

### A small BetterDiscord plugin for turning fullwidth characters into clean text.

[![BetterDiscord Plugin](https://img.shields.io/badge/BetterDiscord-Plugin-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://betterdiscord.app/)
[![Version](https://img.shields.io/badge/Version-1.2.0-00b894?style=for-the-badge)](#)
[![JavaScript](https://img.shields.io/badge/JavaScript-Plugin-f1c40f?style=for-the-badge&logo=javascript&logoColor=222)](#)
[![Keyboard Shortcut](https://img.shields.io/badge/Shortcut-Ctrl%20%2B%20Shift%20%2B%20U-6c5ce7?style=for-the-badge)](#usage)

`Text Normalizer` converts fullwidth letters, numbers, punctuation and ideographic spaces in the currently focused chat. It is useful when text looks unusually spaced out after being copied from somewhere.

</div>

---

<div align="center">

### 📌 Quick Navigation

[![Features](https://img.shields.io/badge/✨%20Features-Explore-00b894?style=flat-square)](#features)
[![Installation](https://img.shields.io/badge/🔧%20Installation-Guide-0984e3?style=flat-square)](#installation)
[![Usage](https://img.shields.io/badge/⌨️%20Usage-How%20to%20Use-6c5ce7?style=flat-square)](#usage)
[![Conversion](https://img.shields.io/badge/🔤%20Conversion-Examples-e17055?style=flat-square)](#what-it-converts)
[![How It Works](https://img.shields.io/badge/🧠%20How%20It%20Works-Details-8e44ad?style=flat-square)](#how-it-works)
[![Notes](https://img.shields.io/badge/⚠️%20Notes-Read-d63031?style=flat-square)](#important-notes)
[![Author](https://img.shields.io/badge/👤%20Author-Bryer-00cec9?style=flat-square)](#author)
[![License](https://img.shields.io/badge/⚖️%20License-Info-636e72?style=flat-square)](#license)

</div>

---

<a id="features"></a>
<div align="center">

## ✨ Features

<table>
  <tr>
    <td width="50%" align="center">
      <h3>🔤 Character Normalization</h3>
      <p>Convert fullwidth Latin characters, numbers and punctuation into their clean format.</p>
      <img src="https://img.shields.io/badge/Letters-✔-brightgreen?style=flat-square" />
      <img src="https://img.shields.io/badge/Numbers-✔-brightgreen?style=flat-square" />
      <img src="https://img.shields.io/badge/Punctuation-✔-brightgreen?style=flat-square" />
    </td>
    <td width="50%" align="center">
      <h3>⌨️ Custom Keyboard Shortcut</h3>
      <p>Converts using a configurable key combination.</p>
      <img src="https://img.shields.io/badge/Default-Ctrl%20%2B%20Shift%20%2B%20U-6c5ce7?style=flat-square" />
      <img src="https://img.shields.io/badge/Customizable-✔-brightgreen?style=flat-square" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <h3>💬 Discord Editor Support</h3>
      <p>Works with a focused message and supported message-editing inputs.</p>
      <img src="https://img.shields.io/badge/Message%20Composer-✔-brightgreen?style=flat-square" />
      <img src="https://img.shields.io/badge/Message%20Editing-✔-brightgreen?style=flat-square" />
    </td>
  </tr>
</table>

</div>

<div align="center">

### Supported Conversions

![Fullwidth Letters](https://img.shields.io/badge/Fullwidth%20Letters-✔-brightgreen?style=flat-square)
![Fullwidth Numbers](https://img.shields.io/badge/Fullwidth%20Numbers-✔-brightgreen?style=flat-square)
![Fullwidth Punctuation](https://img.shields.io/badge/Fullwidth%20Punctuation-✔-brightgreen?style=flat-square)
![Ideographic Space](https://img.shields.io/badge/Ideographic%20Space-✔-brightgreen?style=flat-square)
![Configurable Keybind](https://img.shields.io/badge/Configurable%20Keybind-✔-brightgreen?style=flat-square)
![Local Processing](https://img.shields.io/badge/Local%20Processing-✔-brightgreen?style=flat-square)

</div>

---

<a id="installation"></a>

## 🔧 Installation

> [!NOTE]
> BetterDiscord must already be installed. This repository contains the plugin file, not the Discord client or BetterDiscord installer.

| Step | Action |
| --- | --- |
| 1️⃣ | Open this repository and download `ＴｅｘｔNormalizer.plugin.js` using GitHub's **Raw** download option. |
| 2️⃣ | Open Discord **User Settings → BetterDiscord → Plugins**. |
| 3️⃣ | Click **Open Plugins Folder**. |
| 4️⃣ | Move `ＴｅｘｔNormalizer.plugin.js` into that folder. |
| 5️⃣ | Return to the Plugins page and enable **Ｔｅｘｔ Normalizer**. |

If the plugin does not appear immediately, use the Plugins page's reload option or restart Discord.

---

<a id="usage"></a>

## ⌨️ Usage

### Default Keyboard Shortcut

<div align="center">

<img src="https://img.shields.io/badge/CTRL-key-2d3436?style=for-the-badge" />
<img src="https://img.shields.io/badge/SHIFT-key-2d3436?style=for-the-badge" />
<img src="https://img.shields.io/badge/U-key-2d3436?style=for-the-badge" />

**Ctrl + Shift + U**

</div>

1. Click in the chat message that you want to normalize.
2. Make sure the text is in that field and is focused.
3. Press **Ctrl + Shift + U**. _(Or your configured keybind)_

### Change the Keybind

1. Open **User Settings → BetterDiscord → Plugins**.
2. Find **Ｔｅｘｔ Normalizer** and open its settings.
3. Bind the key combination you want to use.

---

<a id="what-it-converts"></a>

## 🔤 What It Converts

The plugin converts the fullwidth ASCII block (`U+FF01`–`U+FF5E`) and the ideographic space (`U+3000`). _It does not attempt to normalize every Unicode character or every kind of decorative alphabet._

| Before | After |
| --- | --- |
| `Ｂａｃｋｇｒｏｕｎｄ` | `Background` |
| `Ｔｅｓｔｉｎｇ　１２３` | `Testing 123` |
| `Ｈｅｌｌｏ！` | `Hello!` |
| `［ ］　－　／` | `[ ] - /` |

### Example

**Before**

```text
Ｈｅｌｌｏ　Ｗｏｒｌｄ！　Ｔｅｓｔｉｎｇ　１２３
```

**After**

```text
Hello World! Testing 123
```

---

<a id="important-notes"></a>

## ⚠️ Important Notes

| Note | Details |
| --- | --- |
| Focus matters | The Discord message or edit field must be focused when the shortcut is pressed. |
| Supported characters | Only the fullwidth ASCII range and the ideographic space listed above are converted. |
| Discord updates | The plugin looks for Discord's editor internals when using the Slate path. Changes to Discord or React may affect that detection. |
| No automatic sending | The plugin only changes the text in the editor. You still decide when to send or save the message. |
| Local processing | Message text is processed locally; the plugin does not make network requests. |

> [!TIP]
> After normalizing a message, you can copy it into another application to check that the actual text was converted, not just its appearance in Discord.

---

<a id="author"></a>
<div align="center">

## 👤 Author

<table>
  <tr>
    <td align="center" width="220">
      <h3>Latency Bryer</h3>
      <a href="https://github.com/LatencyBryer">
        <img src="https://github.com/LatencyBryer.png" width="120" height="120" alt="GitHub profile picture" />
      </a>
      <br /><br />
      <a href="https://github.com/LatencyBryer">
        <img src="https://img.shields.io/badge/GitHub-Follow-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
      </a>
      <br /><br />
      <a href="https://discordapp.com/users/896449611168874507">
        <img src="https://img.shields.io/badge/Discord-Contact%20Me-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Discord" />
      </a>
    </td>
  </tr>
</table>

</div>

> For bug reports, suggestions or compatibility issues, please use the repository's **Issues** tab.