async function carregarPosts() {
    const container = document.querySelector('.grid-posts');
    try {
        const resposta = await fetch('api/posts', { cache: 'no-store' });
        let posts;
        if (resposta.status === 404 || resposta.status >= 500) {
            posts = await consultarDadosPublicos('posts', {
                select: 'titulo,slug,resumo,categoria,imagem_url,criado_em',
                publicado: 'eq.true', order: 'criado_em.desc', limit: '6',
            });
        } else {
            if (!resposta.ok) throw new Error('Postagens indisponíveis.');
            posts = (await resposta.json()).posts;
        }

        if (!posts.length) {
            container.textContent = 'Nenhuma postagem publicada.';
            return;
        }
        container.replaceChildren(...posts.map(post => {
            const card = document.createElement('article');
            card.className = 'card-post';
            const imagem = imagemPublica(post.imagem_url, post.titulo);
            if (imagem) {
                imagem.className = 'imagem-post';
                card.append(imagem);
            }
            const categoria = document.createElement('span');
            categoria.textContent = post.categoria || '';
            const titulo = document.createElement('h2');
            titulo.textContent = post.titulo;
            const data = document.createElement('p');
            data.className = 'data';
            data.textContent = post.criado_em ? new Date(post.criado_em).toLocaleDateString('pt-BR') : '';
            const resumo = document.createElement('p');
            resumo.textContent = post.resumo || '';
            const link = document.createElement('a');
            link.href = 'post.html?' + new URLSearchParams({ slug: post.slug });
            link.textContent = 'Leia mais';
            card.append(categoria, titulo, data, resumo, link);
            return card;
        }));
    } catch {
        container.textContent = 'Não foi possível carregar as postagens.';
    }
}

carregarPosts();
