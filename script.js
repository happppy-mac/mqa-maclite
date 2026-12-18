(function () {
    // ==========================================
    // 1. 滚动效果（三角形滑入 + 线条生长变色）
    //    合并为单个 passive 滚动监听，用 rAF 节流
    // ==========================================
    const triangleRight = document.querySelector('.bg-triangle-right');
    const triangleLeft = document.querySelector('.bg-triangle-left');
    const treeSvg = document.querySelector('.tree-svg');
    const treeLines = document.querySelectorAll('.tree-line');

    let scrollTicking = false;

    function updateScrollEffects() {
        scrollTicking = false;

        if (triangleRight && triangleLeft) {
            const active = window.scrollY > 50;
            triangleRight.classList.toggle('active', active);
            triangleLeft.classList.toggle('active', active);
        }

        if (!treeSvg || treeLines.length === 0) return;

        const rect = treeSvg.getBoundingClientRect();
        const start = window.innerHeight - 50;
        const end = window.innerHeight - 800;

        let progress = (start - rect.top) / (start - end);
        if (progress < 0) progress = 0;
        if (progress > 1) progress = 1;

        const totalLength = 2000;

        treeLines.forEach(function (line, index) {
            let lineProgress = progress;

            // index 1、2 的线条：总进度超过 0.4 后才开始
            if (index === 1 || index === 2) {
                lineProgress = (progress - 0.4) * 1.5;
            }

            if (lineProgress < 0) lineProgress = 0;
            if (lineProgress > 1) lineProgress = 1;

            line.style.strokeDashoffset = totalLength - (totalLength * lineProgress);

            if (progress > 0.2) {
                line.style.stroke = '#0071e3';
                line.style.filter = 'drop-shadow(0 0 6px rgba(0, 113, 227, 0.6))';
            } else {
                line.style.stroke = 'rgba(0, 113, 227, 0.3)';
                line.style.filter = 'none';
            }
        });
    }

    window.addEventListener('scroll', function () {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(updateScrollEffects);
    }, { passive: true });

    // ==========================================
    // 2. 鼠标手电筒光晕（rAF 节流）
    // ==========================================
    const glow = document.querySelector('.mouse-glow');
    if (glow) {
        let mouseTicking = false;
        let mouseX = 0;
        let mouseY = 0;

        document.addEventListener('mousemove', function (e) {
            mouseX = e.clientX;
            mouseY = e.clientY;
            if (mouseTicking) return;
            mouseTicking = true;
            requestAnimationFrame(function () {
                glow.style.opacity = '1';
                glow.style.left = mouseX + 'px';
                glow.style.top = mouseY + 'px';
                mouseTicking = false;
            });
        });

        document.addEventListener('mouseleave', function () {
            glow.style.opacity = '0';
        });
    }

    // ==========================================
    // 3. 卡片 3D 倾斜 (丝滑防抖版)
    // ==========================================
    document.querySelectorAll('.card-wrapper').forEach(function (wrapper) {
        const card = wrapper.querySelector('.story-card');
        if (!card) return;

        let rafId = null;

        wrapper.addEventListener('mousemove', function (e) {
            if (rafId) return;

            rafId = requestAnimationFrame(function () {
                const rect = wrapper.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateX = ((y - centerY) / centerY) * -20;
                const rotateY = ((x - centerX) / centerX) * 20;

                card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
                rafId = null;
            });
        });

        wrapper.addEventListener('mouseleave', function () {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            card.style.transform = 'rotateX(0) rotateY(0) scale(1)';
            card.style.transition = 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)';
        });

        wrapper.addEventListener('mouseenter', function () {
            card.style.transition = 'transform 0.1s ease';
        });
    });
})();
