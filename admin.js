const secoesAdmin = {
    inicio: 'Visão geral',
    blog: 'Blog',
    faq: 'FAQ',
    pontos: 'Pontos de coleta',
    ecopontos: 'Ecopontos',
    admins: 'Administradores',
};

async function iniciarAdmin() {
    const estado = document.getElementById('admin-estado');
    const erro = document.getElementById('admin-erro');
    const aviso = document.getElementById('admin-aviso-painel');
    const painel = document.getElementById('admin-painel');
    const conta = document.getElementById('admin-conta');
    const voltar = document.getElementById('admin-voltar');
    const menu = document.getElementById('admin-menu');
    const titulo = document.getElementById('admin-secao-titulo');
    const texto = document.getElementById('admin-secao-texto');

    function voltarParaLogin(destino = 'conta.html') {
        conta.hidden = true;
        painel.hidden = true;
        menu.replaceChildren();
        window.location.replace(destino);
    }

    function mostrarPainel(admin) {
        const papel = papeisAdmin[admin.papel];
        const botoes = ['inicio', ...papel.secoes].map(secao => {
            const botao = document.createElement('button');
            botao.type = 'button';
            botao.textContent = secoesAdmin[secao];
            botao.addEventListener('click', () => {
                menu.querySelector('[aria-current]')?.removeAttribute('aria-current');
                botao.setAttribute('aria-current', 'page');
                titulo.textContent = secoesAdmin[secao];
                texto.textContent = secao === 'inicio'
                    ? 'Escolha uma seção no menu para conferir o acesso da sua conta.'
                    : 'Esta seção será implementada em uma próxima etapa.';
                titulo.focus();
            });
            return botao;
        });
        botoes[0].setAttribute('aria-current', 'page');
        menu.replaceChildren(...botoes);
        titulo.textContent = secoesAdmin.inicio;
        texto.textContent = 'Escolha uma seção no menu para conferir o acesso da sua conta.';
        document.getElementById('admin-nome').textContent = admin.nome?.trim() || 'Administrador';
        document.getElementById('admin-papel').textContent = papel.nome;
        aviso.hidden = true;
        voltar.hidden = true;
        conta.hidden = false;
        painel.hidden = false;
        titulo.focus();
    }

    estado.textContent = 'Verificando o acesso ao painel…';
    try {
        if (!window.sessionStorage.getItem(chaveSessaoEcoPonto)) {
            voltarParaLogin();
            return;
        }

        const cliente = await criarClienteAuth(chaveSessaoEcoPonto);
        const { data: { session } } = await cliente.auth.getSession();
        if (!session) {
            voltarParaLogin();
            return;
        }
        const { data: { user }, error: erroUsuario } = await cliente.auth.getUser();
        if (erroUsuario || !user) {
            await encerrarSessaoAuth(cliente, chaveSessaoEcoPonto).catch(() => {});
            voltarParaLogin('conta.html?motivo=sessao');
            return;
        }
        const admin = await buscarAdministrador(cliente, user.id);
        if (!admin) {
            await encerrarSessaoAuth(cliente, chaveSessaoEcoPonto).catch(() => {});
            voltarParaLogin('conta.html?motivo=permissao');
            return;
        }
        cliente.auth.onAuthStateChange(evento => {
            if (evento === 'SIGNED_OUT') voltarParaLogin();
        });
        document.getElementById('admin-sair').addEventListener('click', async () => {
            painel.hidden = true;
            conta.hidden = true;
            aviso.hidden = false;
            estado.textContent = 'Encerrando a sessão…';
            await encerrarSessaoAuth(cliente, chaveSessaoEcoPonto).catch(() => {});
            voltarParaLogin();
        });
        mostrarPainel(admin);
    } catch {
        erro.textContent = 'Não foi possível verificar o acesso ao painel. Tente novamente.';
    } finally {
        estado.textContent = '';
    }
}

iniciarAdmin();
