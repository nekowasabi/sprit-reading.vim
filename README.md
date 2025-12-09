# spritz.vim

Spritz スタイルのスピード読書プラグイン for Vim/Neovim (denops.vim)

ORP（Optimal Recognition Point）をハイライトし、Webview GUIウィンドウで単語を順次表示します。

## 必要条件

- Vim/Neovim
- [denops.vim](https://github.com/vim-denops/denops.vim)
- Deno

## インストール

vim-plug:
```vim
Plug 'vim-denops/denops.vim'
Plug '~/.config/nvim/plugged/tmp/spritz.vim'
```

## 使い方

```vim
:SpritzStart              " バッファ全体を読み込んで開始
:'<,'>SpritzStart         " ビジュアル選択範囲を読み込んで開始
:SpritzSetWpm 400         " 速度を400 WPMに設定
:SpritzSetFontSize 60     " フォントサイズを60pxに設定
```

## Webview キー操作

| キー | 動作 |
|------|------|
| `Space` | 再生/一時停止 |
| `←` / `h` | 速度 -50 WPM |
| `→` / `l` | 速度 +50 WPM |
| `+` / `=` | フォント拡大 |
| `-` | フォント縮小 |
| `n` | 次の単語 |
| `p` | 前の単語 |
| `r` | 最初から |
| `Esc` | 閉じる |

## 設定

```vim
let g:spritz_wpm = 300           " 初期WPM (100-1000)
let g:spritz_font_size = 48      " フォントサイズ (px)
let g:spritz_window_width = 600  " ウィンドウ幅 (px)
let g:spritz_window_height = 200 " ウィンドウ高さ (px)
let g:spritz_always_on_top = v:true  " 常に最前面
let g:spritz_show_progress = v:true  " 進捗バー表示
```

## ライセンス

MIT
