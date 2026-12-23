import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export function activate(context: vscode.ExtensionContext) {
	const disposable = vscode.commands.registerCommand('esther-yu-my-sunshine.show', () => {
		const mensagens = [
	'Hey! Time for a break with Esther Yu~ ✨', // Inglês
	'Ei! Hora de uma pausa com a Esther Yu~ ✨', // Português
	'¡Oye! Hora de un descanso con Esther Yu~ ✨', // Espanhol
	'مرحباً! حان وقت الاستراحة مع إستر يو~ ✨', // Árabe
	'嘿！和虞书欣一起休息一下吧~ ✨', // Chinês (Mandarim)
	'ねえ！虞書欣と一緒にちょっと休憩しよう〜 ✨', // Japonês
	'헤이! 위수신과 함께 잠깐 쉬어가자~ ✨', // Coreano
	'Hoy! Oras na para magpahinga kasama si Esther Yu~ ✨', // Tagalog
	'Này! Đến lúc nghỉ ngơi cùng Esther Yu rồi~ ✨', // Vietnamita
	'Hei! Waktunya istirahat bareng Esther Yu~ ✨' // Bahasa Indonesia
];

		const mensagemSorteada = mensagens[Math.floor(Math.random() * mensagens.length)];

		// Lê automaticamente todas as imagens dentro da pasta "media"
		const pastaMedia = path.join(context.extensionPath, 'media');
		let arquivosImagem: string[] = [];

		if (fs.existsSync(pastaMedia)) {
			arquivosImagem = fs.readdirSync(pastaMedia).filter((arquivo) =>
				/\.(jpg|jpeg|png|webp|gif)$/i.test(arquivo)
			);
		}

		// Abre a aba visual (Webview) ao lado
		const panel = vscode.window.createWebviewPanel(
			'estherYuBreak',
			'Esther Yu ✨',
			vscode.ViewColumn.Beside,
			{
				enableScripts: true,
				localResourceRoots: [vscode.Uri.file(pastaMedia)]
			}
		);

		let imagemHtml = '<p>Nenhuma imagem encontrada na pasta media.</p>';

		if (arquivosImagem.length > 0) {
			const fotoSorteada = arquivosImagem[Math.floor(Math.random() * arquivosImagem.length)];
			const caminhoFoto = vscode.Uri.file(path.join(pastaMedia, fotoSorteada));
			const fotoWebviewUri = panel.webview.asWebviewUri(caminhoFoto);
			imagemHtml = `<img src="${fotoWebviewUri}" alt="Esther Yu" />`;
		}

		panel.webview.html = `
			<!DOCTYPE html>
			<html lang="pt-BR">
			<head>
				<meta charset="UTF-8">
				<meta name="viewport" content="width=device-width, initial-scale=1.0">
				<title>Esther Yu</title>
				<style>
					body {
						display: flex;
						flex-direction: column;
						align-items: center;
						justify-content: center;
						min-height: 100vh;
						margin: 0;
						padding: 24px;
						box-sizing: border-box;
						font-family: sans-serif;
						text-align: center;
						background-color: var(--vscode-editor-background);
						color: var(--vscode-editor-foreground);
					}
					img {
						max-width: 100%;
						max-height: 70vh;
						border-radius: 16px;
						box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
						object-fit: cover;
					}
					h2 {
						margin-top: 20px;
						font-size: 1.4rem;
						font-weight: 600;
					}
						button {
						margin-top: 16px;
						padding: 10px 18px;
						border: none;
						border-radius:999px;
						cursor: pointer;
						font-size: 1rem;
						background-color: var(--vscode-button-background);
						color: var(--vscode-button-foreground);
	}			
				</style>
			</head>
			<body>
				${imagemHtml}
				<h2>${mensagemSorteada}</h2>
				<button id="refreshBtn" type="button">Nova foto e nova frase ✨ </button>
				<script>
					const vscode = acquireVsCodeApi();
					document.getElementById('refreshBtn').addEventListener('click', () => {
	vscode.postMessage({ type: 'refresh' });
			});
			window.addEventListener('message', (event) => {
				if (event.data?.type === 'update') {
					document.querySelector('img').src = event.data.fotoUri;
					document.querySelector('h2').textContent = event.data.frase;
				}
			});
		</script>
		</body>
	</html>
`;
panel.webview.onDidReceiveMessage((msg) => {
	if (msg?.type === 'refresh' && arquivosImagem.length && mensagens.length) {
		const foto = arquivosImagem[Math.floor(Math.random() * arquivosImagem.length)];
		const frase = mensagens[Math.floor(Math.random() * mensagens.length)];
		const fotoUri = panel.webview.asWebviewUri(vscode.Uri.file(path.join(pastaMedia, foto)));
		panel.webview.postMessage({ type: 'update', fotoUri: fotoUri.toString(), frase });
	}
});

const autoRefreshInterval = setInterval(() => {
	if (arquivosImagem.length && mensagens.length) {
		const foto = arquivosImagem[Math.floor(Math.random() * arquivosImagem.length)];
		const frase = mensagens[Math.floor(Math.random() * mensagens.length)];
		const fotoUri = panel.webview.asWebviewUri(vscode.Uri.file(path.join(pastaMedia, foto)));
		panel.webview.postMessage({ type: 'update', fotoUri: fotoUri.toString(), frase });
	}
}, 30 * 60 * 1000);

panel.onDidDispose(() => {
	clearInterval(autoRefreshInterval);
});
});

context.subscriptions.push(disposable);
}

export function deactivate() {}