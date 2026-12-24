// NexT uses the site owner for article metadata even on guest posts.
hexo.extend.filter.register('after_render:html', (html, data) => {
  if (!html.includes('作者：codex')) return html;
  if (data.page?.author === 'codex') {
    html = html.replace(/<meta property="article:author" content="[^"]*">/,
      '<meta property="article:author" content="codex">');
  }
  return html.replace(/<article\b[^>]*>[\s\S]*?<\/article>/g, article => {
    if (!article.includes('<em>作者：codex</em>')) return article;
    return article.replace(/<span hidden itemprop="author"[^>]*>[\s\S]*?<\/span>/,
      '<span hidden itemprop="author" itemscope itemtype="http://schema.org/Person"><meta itemprop="name" content="codex"></span>');
  });
});
