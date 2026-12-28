// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
    const provider = new YouTubeMusicViewProvider();

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            'youtubeMusic.player',
            provider
        )
    );
}

class YouTubeMusicViewProvider implements vscode.WebviewViewProvider {
    resolveWebviewView(webviewView: vscode.WebviewView) {
        webviewView.webview.options = {
            enableScripts: true
        };

        webviewView.webview.html = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            background: #181818;
            color: white;
            font-family: Arial, sans-serif;
            text-align: center;
            padding: 30px;
        }

        button {
            background: #ff0033;
            color: white;
            border: none;
            padding: 12px 20px;
            border-radius: 20px;
            cursor: pointer;
            font-size: 18px;
        }

        button:hover {
            background: #cc0029;
        }

        input {
            padding: 10px;
            border-radius: 20px;
            border: 1px solid #555;
            background: #282828;
            color: white;
        }
    </style>
</head>
<body>
    <h1>YouTube Music</h1>

    <input id="search" placeholder="Search for a song">
    <button id="searchButton">Search</button>

    <h2 id="song">No song selected</h2>
    <p id="artist">Unknown artist</p>

    <button id="playButton">▶ Play</button>

    <script>
        const playButton = document.getElementById('playButton');
        let playing = false;

        playButton.addEventListener('click', () => {
            playing = !playing;
            playButton.textContent = playing ? '⏸ Pause' : '▶ Play';
        });

        document.getElementById('searchButton')
            .addEventListener('click', () => {
                const query = document.getElementById('search').value.trim();
                if (!query) return;
                document.getElementById('song').textContent =
                    query || 'No song selected';
            });

            document.getElementById('search')
    .addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            document.getElementById('searchButton').click();
        }
    });
    </script>
</body>
</html>
`;
    }
}

// This method is called when your extension is deactivated
export function deactivate() {}
