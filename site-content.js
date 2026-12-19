// 共用的内容加载与渲染工具（所有页面引入，无需构建工具）
(function () {
    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // 支持 **粗体**、*斜体*、`代码`、[链接](https://...)
    function formatInline(text) {
        let s = escapeHtml(text);
        s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
        s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        s = s.replace(/\*(.+?)\*/g, '<em>$1</em>');
        s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
            '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
        return s;
    }

    // 轻量 Markdown 渲染：标题、段落、无序列表、引用、行内格式
    function renderMarkdown(markdown, options) {
        options = options || {};
        const lines = String(markdown || '').replace(/\r\n?/g, '\n').split('\n');
        const out = [];
        let i = 0;
        let firstParagraph = true;

        while (i < lines.length) {
            const line = lines[i];

            if (!line.trim()) {
                i++;
                continue;
            }

            const heading = line.match(/^(#{1,6})\s+(.*)$/);
            if (heading) {
                const tag = heading[1].length <= 2 ? 'h2' : 'h3';
                out.push('<' + tag + '>' + formatInline(heading[2].trim()) + '</' + tag + '>');
                i++;
                continue;
            }

            if (/^\s*[-*+]\s+/.test(line)) {
                const items = [];
                while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
                    items.push('<li>' + formatInline(lines[i].replace(/^\s*[-*+]\s+/, '').trim()) + '</li>');
                    i++;
                }
                out.push('<ul>' + items.join('') + '</ul>');
                continue;
            }

            if (/^\s*>\s?/.test(line)) {
                const quote = [];
                while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
                    quote.push(formatInline(lines[i].replace(/^\s*>\s?/, '').trim()));
                    i++;
                }
                out.push('<blockquote><p>' + quote.join('<br>') + '</p></blockquote>');
                continue;
            }

            const para = [line.trim()];
            i++;
            while (i < lines.length && lines[i].trim() &&
                   !/^#{1,6}\s+/.test(lines[i]) &&
                   !/^\s*[-*+]\s+/.test(lines[i]) &&
                   !/^\s*>\s?/.test(lines[i])) {
                para.push(lines[i].trim());
                i++;
            }
            const cls = (firstParagraph && options.leadFirstParagraph) ? ' class="lead"' : '';
            out.push('<p' + cls + '>' + formatInline(para.join(' ')) + '</p>');
            firstParagraph = false;
        }

        return out.join('');
    }

    // 把 /uploads/xxx 这类站内绝对路径转成相对路径，
    // 这样部署在 GitHub Pages 的子路径（/仓库名/）下也能正确加载资源
    function resolveUrl(url) {
        if (!url) return '';
        const s = String(url);
        if (s.indexOf('/') === 0 && s.indexOf('//') !== 0) {
            return s.slice(1);
        }
        return s;
    }

    // 读取 content/apps.json，只返回已发布的软件，并按 sort_order 排序
    function loadApps() {
        return fetch('content/apps.json', { cache: 'no-cache' })
            .then(function (res) {
                if (!res.ok) throw new Error('HTTP ' + res.status);
                return res.json();
            })
            .then(function (data) {
                const apps = Array.isArray(data.apps) ? data.apps : [];
                return apps
                    .filter(function (app) { return app && app.published === true && app.slug; })
                    .sort(function (a, b) {
                        return (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0);
                    });
            });
    }

    window.MQA = {
        escapeHtml: escapeHtml,
        formatInline: formatInline,
        renderMarkdown: renderMarkdown,
        resolveUrl: resolveUrl,
        loadApps: loadApps
    };
})();
