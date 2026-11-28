async function iniciarConta() {
    const form = document.getElementById('form-conta');
    const campos = document.getElementById('campos-conta');
    const email = document.getElementById('conta-email');
    const senha = document.getElementById('conta-senha');
    const acesso = document.getElementById('conta-acesso');
    const ativa = document.getElementById('conta-ativa');
    const emailAtivo = document.getElementById('conta-email-ativa');
    const estado = document.getElementById('conta-estado');
    const erro = document.getElementById('conta-erro');
    const botaoSair = document.getElementById('conta-sair');
    const linkAdmin = document.getElementById('conta-painel-admin');
    let cliente;

    function carregando(mensagem) {
        campos.disabled = Boolean(mensagem);
        botaoSair.disabled = campos.disabled;
        form.setAttribute('aria-busy', String(campos.disabled));
        estado.textContent = mensagem;
    }

    function mostrarAcesso() {
        ativa.hidden = true;
        linkAdmin.hidden = true;
        emailAtivo.textContent = '';
        acesso.hidden = false;
    }

    async function mostrarConta() {
        const { data: { user }, error } = await cliente.auth.getUser();
        if (error || !user) throw new Error('Sessão inválida.');
        emailAtivo.textContent = user.email ?? '';
        acesso.hidden = true;
        ativa.hidden = false;
        document.getElementById('conta-titulo-ativa').focus();
        const admin = await buscarAdministrador(cliente, user.id).catch(() => null);
        linkAdmin.hidden = ativa.hidden || !admin;
    }

    async function sair() {
        mostrarAcesso();
        await encerrarSessaoAuth(cliente, chaveSessaoEcoPonto);
    }

    carregando('Conectando…');
    try {
        cliente = await criarClienteAuth(chaveSessaoEcoPonto);
    } catch {
        carregando('');
        campos.disabled = true;
        erro.textContent = 'O login está indisponível no momento. Você pode continuar como visitante.';
        return;
    }

    cliente.auth.onAuthStateChange(evento => {
        if (evento === 'SIGNED_OUT') mostrarAcesso();
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (campos.disabled) return;
        erro.textContent = '';
        carregando('Entrando…');
        try {
            const { error } = await cliente.auth.signInWithPassword({
                email: email.value.trim(),
                password: senha.value,
            });
            if (error) {
                erro.textContent = erroDeLogin(error);
                return;
            }
            await mostrarConta();
        } catch {
            await sair().catch(() => {});
            erro.textContent = 'Não foi possível iniciar sua sessão. Tente novamente.';
        } finally {
            senha.value = '';
            carregando('');
        }
    });

    botaoSair.addEventListener('click', async () => {
        erro.textContent = '';
        carregando('Encerrando a sessão…');
        try {
            await sair();
        } catch {
            erro.textContent = 'Sua sessão foi encerrada neste navegador.';
        } finally {
            carregando('');
            email.focus();
        }
    });

    try {
        const { data: { session } } = await cliente.auth.getSession();
        if (session) await mostrarConta();
    } catch {
        await sair().catch(() => {});
        erro.textContent = 'Não foi possível restaurar sua sessão. Entre novamente.';
    } finally {
        carregando('');
    }
}

iniciarConta();
