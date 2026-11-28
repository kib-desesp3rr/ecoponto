async function carregarPost() {
    const container = document.getElementById('post');
    const slug = new URLSearchParams(location.search).get('slug');
    if (!slug) {
        container.textContent = 'Postagem não encontrada.';
        return;
    }

    try {
        const resposta = await fetch('api/posts/' + encodeURIComponent(slug), { cache: 'no-store' });
        let post;
        if (resposta.status === 404 || resposta.status >= 500) {
            [post] = await consultarDadosPublicos('posts', {
                select: 'titulo,conteudo,categoria,autor,imagem_url,criado_em',
                slug: 'eq.' + slug, publicado: 'eq.true', limit: '1',
            });
        } else {
            if (!resposta.ok) throw new Error('Postagem indisponível.');
            post = await resposta.json();
        }
        if (!post) {
            container.textContent = 'Postagem não encontrada.';
            return;
        }
        const categoria = document.createElement('span');
        categoria.textContent = post.categoria || '';
        const titulo = document.createElement('h1');
        titulo.textContent = post.titulo;
        const autor = document.createElement('p');
        autor.textContent = post.autor || '';
        const data = document.createElement('p');
        data.textContent = post.criado_em ? new Date(post.criado_em).toLocaleDateString('pt-BR') : '';
        const imagem = imagemPublica(post.imagem_url, post.titulo);
        const conteudo = document.createElement('div');
        conteudo.className = 'post-conteudo-texto';
        conteudo.textContent = post.conteudo || '';
        container.replaceChildren(categoria, titulo, autor, data);
        if (imagem) container.append(imagem);
        container.append(conteudo);
    } catch {
        container.textContent = 'Não foi possível carregar a postagem.';
    }
}

carregarPost();
