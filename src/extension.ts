
import * as vscode from 'vscode';
import { execFile } from 'child_process';
import * as path from 'path';

export function activate(context: vscode.ExtensionContext) {
    const provider = new YouTubeMusicViewProvider(context);

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            'youtubeMusic.player',
            provider
        )
    );
}

class YouTubeMusicViewProvider implements vscode.WebviewViewProvider {
    constructor(private readonly context: vscode.ExtensionContext) {}

    resolveWebviewView(webviewView: vscode.WebviewView) {
        webviewView.webview.options = {
            enableScripts: true
        };

        webviewView.webview.onDidReceiveMessage(async (message) => {
            if (message.command === 'search') {
                const query = String(message.query || '').trim();

                if (!query) return;

                const python = process.platform === 'win32'
                    ? 'py'
                    : 'python3';

                const script = path.join(
                    this.context.extensionPath,
                    'python',
                    'backend.py'
                );

                execFile(
                    python,
                    [script, 'search', query],
                    {
                        cwd: this.context.extensionPath,
                        windowsHide: true,
                        maxBuffer: 5 * 1024 * 1024
                    },
                    (error, stdout, stderr) => {
                        if (error) {
                            webviewView.webview.postMessage({
                                command: 'error',
                                message: stderr || error.message
                            });
                            return;
                        }

                        try {
                            const songs = JSON.parse(stdout);

                            if (!Array.isArray(songs)) {
                                throw new Error(
                                    songs.error || 'Unexpected response'
                                );
                            }

                            webviewView.webview.postMessage({
                                command: 'searchResults',
                                songs
                            });
                        } catch (error) {
                            webviewView.webview.postMessage({
                                command: 'error',
                                message: String(error)
                            });
                        }
                    }
                );
            }
        });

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
            max-width: 90%;
        }

        #results {
            margin-top: 25px;
            text-align: left;
        }

        .result {
            background: #282828;
            padding: 12px;
            margin-bottom: 10px;
            border-radius: 8px;
            cursor: pointer;
        }

        .result:hover {
            background: #383838;
        }

        .artist {
            color: #aaa;
            font-size: 13px;
            margin-top: 5px;
        }

        #status {
            color: #aaa;
            font-size: 13px;
        }
    </style>
</head>
<body>
    <h1>YouTube Music</h1>

    <input id="search" placeholder="Search for a song">
    <button id="searchButton">Search</button>

    <p id="status"></p>

    <div id="results"></div>

    <h2 id="song">No song selected</h2>
    <p id="artist">Unknown artist</p>

    <button id="playButton">▶ Play</button>

    <script>
        const vscode = acquireVsCodeApi();

        const searchInput = document.getElementById('search');
        const searchButton = document.getElementById('searchButton');
        const results = document.getElementById('results');
        const status = document.getElementById('status');

        function search() {
            const query = searchInput.value.trim();

            if (!query) return;

            results.innerHTML = '';
            status.textContent = 'Searching...';

            vscode.postMessage({
                command: 'search',
                query
            });
        }

        searchButton.addEventListener('click', search);

        searchInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                search();
            }
        });

        window.addEventListener('message', (event) => {
            const message = event.data;

            if (message.command === 'error') {
                status.textContent = 'Error: ' + message.message;
                return;
            }

            if (message.command === 'searchResults') {
                results.innerHTML = '';

                const songs = message.songs;

                status.textContent =
                    songs.length + ' results found';

                songs.forEach((song) => {
                    const item = document.createElement('div');
                    item.className = 'result';

                    const title = document.createElement('strong');
                    title.textContent = song.title || 'Unknown title';

                    const artist = document.createElement('div');
                    artist.className = 'artist';
                    artist.textContent =
                        (song.artists || []).join(', ') || 'Unknown artist';

                    item.appendChild(title);
                    item.appendChild(artist);

                    item.addEventListener('click', () => {
                        document.getElementById('song').textContent =
                            song.title || 'Unknown title';

                        document.getElementById('artist').textContent =
                            (song.artists || []).join(', ');

                        status.textContent = 'Song selected';
                    });

                    results.appendChild(item);
                });
            }
        });

        document.getElementById('playButton')
            .addEventListener('click', () => {
                status.textContent =
                    'Playback has not been implemented yet.';
            });
    </script>
</body>
</html>
`;
    }
}

export function deactivate() {}
