document.addEventListener('DOMContentLoaded', () => {

    // ── State ───────────────────────────────────────────────────────────
    const MAX_SLOTS = 5;
    let reputation = 94.2;
    let totalStrikes = 0;
    let ongoingWorks = [];
    let postedWorks  = [];
    let pendingSubmitId = null;
    let activeFilter = 'all';

    // ── Seed ongoing ─────────────────────────────────────────────────────
    const now = Date.now();
    ongoingWorks.push(
        createWork('The Algorithmic Silence', 'An investigation into how AI editorial systems suppress minority voices in global newsrooms.', now - 4 * 86400000, now + 3 * 86400000),
        createWork('Market Watchers', 'How hedge funds exploit pre-publication news embargos through AI scraping.', now - 1 * 86400000, now + 6 * 86400000)
    );

    // ── Seed posted works (simulator demo) ───────────────────────────────
    function makePriceHistory(seed, points) {
        const h = [seed];
        for (let i = 1; i < points; i++) h.push(Math.max(1, h[h.length-1] + (Math.random()-0.42)*seed*0.08));
        return h;
    }

    // OWNED
    postedWorks.push(
        { id: crypto.randomUUID(), ownership: 'owned', title: 'How Big Tech Rewrote the Newsroom', token: '0xa3f1c8b2', cred: 96.1, priceHistory: makePriceHistory(120, 20) },
        { id: crypto.randomUUID(), ownership: 'owned', title: 'The Hidden Algorithm of Public Trust', token: '0xd9e45a71', cred: 88.7, priceHistory: makePriceHistory(260, 20) },
        { id: crypto.randomUUID(), ownership: 'owned', title: 'The Neural Network Leak', token: '0x1c4e9b72', cred: 94.5, priceHistory: makePriceHistory(450, 20) },
        { id: crypto.randomUUID(), ownership: 'owned', title: 'Silicon Sentiments', token: '0x8f2a4d31', cred: 91.2, priceHistory: makePriceHistory(180, 20) },
        { id: crypto.randomUUID(), ownership: 'owned', title: 'Algorithm Transparency Act', token: '0xb2e1f4a9', cred: 97.8, priceHistory: makePriceHistory(890, 20) },
        { id: crypto.randomUUID(), ownership: 'owned', title: 'Bio-Digital Newsfeeds', token: '0xc3d5a1e7', cred: 85.3, priceHistory: makePriceHistory(310, 20) }
    );

    // SOLD
    postedWorks.push(
        { id: crypto.randomUUID(), ownership: 'sold', title: 'Data Privacy as a Luxury', token: '0xf2a1d8c3', cred: 89.4, soldFor: 4820.00, soldTo: 'Reuters Media' },
        { id: crypto.randomUUID(), ownership: 'sold', title: 'The Ghost Writers of Menlo Park', token: '0x9c3e7b12', cred: 92.1, soldFor: 11250.00, soldTo: 'Apex News' },
        { id: crypto.randomUUID(), ownership: 'sold', title: 'Automated Truth Vectors', token: '0x5d9f1a2e', cred: 87.8, soldFor: 3100.00, soldTo: 'OpenPress' },
        { id: crypto.randomUUID(), ownership: 'sold', title: 'Satellite Truth Verification', token: '0xa7b1c4e9', cred: 98.2, soldFor: 25000.00, soldTo: 'Global Intel' },
        { id: crypto.randomUUID(), ownership: 'sold', title: 'Neural Interface Ethics', token: '0x1e2f3a4b', cred: 91.0, soldFor: 7200.00, soldTo: 'Synapse Media' }
    );

    // ACQUIRED
    postedWorks.push(
        { id: crypto.randomUUID(), ownership: 'acquired', title: 'Urban Surveillance 2030', token: '0xe7d4a901', cred: 93.4, boughtFor: 2100.00, boughtFrom: 'J. Mercer' },
        { id: crypto.randomUUID(), ownership: 'acquired', title: 'The AI Strike of 2026', token: '0xb3c82f55', cred: 95.6, boughtFor: 880.00, boughtFrom: 'Freelance Co' },
        { id: crypto.randomUUID(), ownership: 'acquired', title: 'Cognitive Sovereignty Report', token: '0xd1e5f8a4', cred: 89.9, boughtFor: 1550.00, boughtFrom: 'Shadow Analyst' },
        { id: crypto.randomUUID(), ownership: 'acquired', title: 'Quantum Encryption News', token: '0x8c7b6a5d', cred: 99.1, boughtFor: 5400.00, boughtFrom: 'Q-News Team' },
        { id: crypto.randomUUID(), ownership: 'acquired', title: 'Mars Colony Dispatch', token: '0x4f3e2d1c', cred: 82.4, boughtFor: 450.00, boughtFrom: 'Exo-Journalist' }
    );

    // ── Helpers ─────────────────────────────────────────────────────────
    function triggerGlitch() {
        const shell = document.querySelector('.app-shell');
        if (shell) {
            shell.classList.add('glitch-active');
            setTimeout(() => shell.classList.remove('glitch-active'), 450); // INTENSIFIED
        }
    }

    function createWork(title, brief, startedAt, deadline) {
        return { id: crypto.randomUUID(), title, brief, startedAt, deadline, strikes: 0, overdueNotified: false };
    }

    function genHex(len) {
        return '0x' + Array.from({length: len}, () => Math.floor(Math.random()*16).toString(16)).join('');
    }

    function formatCountdown(ms) {
        if (ms <= 0) return null;
        const s = Math.floor(ms / 1000);
        if (s < 60) return s + 's';
        const m = Math.floor(s / 60);
        if (m < 60) return m + 'm ' + (s % 60) + 's';
        const h = Math.floor(m / 60);
        if (h < 24) return h + 'h ' + (m % 60) + 'm';
        return Math.floor(h / 24) + 'd ' + (h % 24) + 'h';
    }

    function updateGlobalStats() {
        if (document.getElementById('stat-rep')) document.getElementById('stat-rep').textContent = reputation.toFixed(1) + '%';
        if (document.getElementById('stat-slots')) document.getElementById('stat-slots').textContent = ongoingWorks.length + ' / ' + MAX_SLOTS;
        if (document.getElementById('stat-strikes')) document.getElementById('stat-strikes').textContent = totalStrikes;
        if (document.getElementById('stat-published')) document.getElementById('stat-published').textContent = postedWorks.length;
    }

    // ── Render Ongoing Cards ─────────────────────────────────────────────
    function renderOngoing() {
        const list = document.getElementById('ongoing-list');
        if (!list) return;
        list.innerHTML = '';
        if (!ongoingWorks.length) list.innerHTML = '<div class="empty-state">No active works.</div>';
        else ongoingWorks.forEach(w => list.appendChild(buildWorkCard(w)));
    }

    function buildWorkCard(w) {
        const remaining = w.deadline === Infinity ? Infinity : w.deadline - Date.now();
        const isOverdue = w.deadline !== Infinity && remaining <= 0;
        const isOpen = w.deadline === Infinity;
        const pct = w.deadline === Infinity ? null : Math.min(100, Math.round(((Date.now() - w.startedAt) / (w.deadline - w.startedAt)) * 100));

        const card = document.createElement('div');
        card.className = 'work-card' + (isOverdue ? ' overdue' : '');
        
        let timerText = isOpen ? 'OPEN' : isOverdue ? 'EXPIRED' : formatCountdown(remaining);
        let timerClass = isOverdue ? 'card-timer red' : 'card-timer';

        const dots = [0,1,2].map(i => `<div class="strike-dot${i < w.strikes ? ' hit' : ''}"></div>`).join('');

        card.innerHTML = `
            <div class="card-top">
                <div class="card-title">${w.title}</div>
                <div class="${timerClass}">${timerText}</div>
            </div>
            <div class="card-brief">${w.brief}</div>
            ${pct !== null ? `<div class="progress-row"><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><span class="progress-pct">${pct}%</span></div>` : ''}
            <div class="card-bottom">
                <div class="strike-dots">${dots}</div>
                <div class="card-actions">
                    <button class="btn-extend">EXTEND</button>
                    <button class="btn-submit">VERIFY</button>
                </div>
            </div>`;

        card.querySelector('.btn-submit').onclick = () => { triggerGlitch(); pendingSubmitId = w.id; openModal('modal-submit-existing'); };
        card.querySelector('.btn-extend').onclick = () => {
            triggerGlitch();
            w.strikes++; totalStrikes++; reputation = Math.max(0, reputation - 3.5);
            if (w.deadline !== Infinity) w.deadline += (w.deadline < Date.now() ? 86400000 : 7 * 86400000);
            updateGlobalStats(); renderOngoing();
        };
        return card;
    }

    // ── Render Posted Cards ──────────────────────────────────────────────
    function drawSparkline(canvas, data, color) {
        if (!canvas) return;
        const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
        ctx.clearRect(0,0,W,H);
        if (!data || data.length < 2) return;
        const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
        ctx.beginPath();
        data.forEach((v, i) => {
            const x = (i / (data.length - 1)) * W;
            const y = H - ((v - min) / range) * (H - 6) - 3;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
    }

    function renderPosted() {
        const list = document.getElementById('posted-list');
        if (!list) return;
        list.innerHTML = '';
        const visible = postedWorks.filter(p => activeFilter === 'all' || p.ownership === activeFilter);

        visible.forEach(p => {
            const card = document.createElement('div');
            card.className = 'posted-card';
            
            if (p.ownership === 'owned') {
                card.style.background = 'var(--pale-cyan)';
                card.innerHTML = `
                    <div class="ownership-badge owned-badge">◆ OWNED</div>
                    <div class="posted-title" style="font-weight:900; font-size:1.2rem;">${p.title}</div>
                    <div class="posted-token" style="font-size:0.7rem; opacity:0.6;">${p.token} // CRED: ${p.cred.toFixed(1)}%</div>
                    <div class="chart-box" style="margin-top:10px; background:rgba(255,255,255,0.3);">
                        <canvas id="spark-${p.id}" width="200" height="40" style="width:100%; height:40px;"></canvas>
                        <div style="font-weight:900; font-size:1.4rem; margin-top:5px;">$${p.priceHistory[p.priceHistory.length-1].toFixed(2)}</div>
                    </div>`;
            } else if (p.ownership === 'sold') {
                card.style.background = 'var(--soft-pink)';
                card.innerHTML = `
                    <div class="ownership-badge" style="background:#000; color:#fff;">↗ SOLD</div>
                    <div class="posted-title" style="font-weight:900; font-size:1.2rem;">${p.title}</div>
                    <div class="posted-token" style="font-size:0.7rem; opacity:0.6;">${p.token} // CRED: ${p.cred.toFixed(1)}%</div>
                    <div class="chart-box" style="margin-top:10px; background:rgba(0,0,0,0.05);">
                        <div style="font-size:0.6rem; font-weight:800; opacity:0.5;">SOLD TO</div>
                        <div style="font-weight:800; font-size:1rem;">${p.soldTo}</div>
                        <div style="font-weight:900; font-size:1.4rem; margin-top:5px;">$${p.soldFor.toLocaleString()}</div>
                    </div>`;
            } else if (p.ownership === 'acquired') {
                card.style.background = 'var(--muted-blue)';
                card.innerHTML = `
                    <div class="ownership-badge" style="background:var(--neon-green); color:#000;">⬇ ACQUIRED</div>
                    <div class="posted-title" style="font-weight:900; font-size:1.2rem;">${p.title}</div>
                    <div class="posted-token" style="font-size:0.7rem; opacity:0.6;">${p.token} // CRED: ${p.cred.toFixed(1)}%</div>
                    <div class="chart-box" style="margin-top:10px; background:rgba(255,255,255,0.2);">
                        <div style="font-size:0.6rem; font-weight:800; opacity:0.5;">FROM</div>
                        <div style="font-weight:800; font-size:1rem;">${p.boughtFrom}</div>
                        <div style="font-weight:900; font-size:1.4rem; margin-top:5px;">$${p.boughtFor.toLocaleString()}</div>
                    </div>`;
            }
            list.appendChild(card);
            if (p.ownership === 'owned') requestAnimationFrame(() => drawSparkline(document.getElementById(`spark-${p.id}`), p.priceHistory, '#000'));
        });
    }

    // ── Interaction Logic ────────────────────────────────────────────────
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.onclick = () => {
            triggerGlitch();
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('tab-ongoing').classList.toggle('hidden', btn.dataset.tab !== 'ongoing');
            document.getElementById('tab-posted').classList.toggle('hidden', btn.dataset.tab !== 'posted');
            if (btn.dataset.tab === 'posted') renderPosted();
        };
    });

    document.querySelectorAll('.filter-pill').forEach(pill => {
        pill.onclick = () => {
            triggerGlitch();
            document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            activeFilter = pill.dataset.filter;
            renderPosted();
        };
    });

    const openModal = (id) => { triggerGlitch(); document.getElementById(id).classList.remove('hidden'); };
    const closeModal = (id) => { triggerGlitch(); document.getElementById(id).classList.add('hidden'); };

    document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeModal(b.dataset.close));
    document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { closeModal(b.dataset.back); openModal(b.dataset.to); });

    document.getElementById('btn-add-work').onclick = () => openModal('modal-add');
    document.getElementById('path-tease').onclick = () => { closeModal('modal-add'); openModal('modal-tease'); };
    document.getElementById('path-direct').onclick = () => { closeModal('modal-add'); openModal('modal-tnc'); };

    document.getElementById('submit-tease').onclick = () => {
        triggerGlitch();
        ongoingWorks.push(createWork(document.getElementById('tease-title').value || 'Untitled', 'Manual Entry', Date.now(), Date.now() + 86400000));
        closeModal('modal-tease'); updateGlobalStats(); renderOngoing();
    };

    document.getElementById('agree-check').onchange = (e) => document.getElementById('submit-direct').disabled = !e.target.checked;
    document.getElementById('submit-direct').onclick = () => { closeModal('modal-tnc'); runBlockchainSim({title:'Direct Post'}); };

    document.getElementById('agree-existing').onchange = (e) => document.getElementById('submit-existing-btn').disabled = !e.target.checked;
    document.getElementById('submit-existing-btn').onclick = () => { 
        const w = ongoingWorks.find(x => x.id === pendingSubmitId);
        closeModal('modal-submit-existing'); runBlockchainSim(w); 
    };

    function runBlockchainSim(work) {
        openModal('modal-processing');
        let i = 0, steps = ['Syncing...', 'Biometrics...', 'Analyzing...', 'Minting...'];
        const iv = setInterval(() => {
            if (i < steps.length) {
                const d = document.createElement('div'); d.textContent = '>> ' + steps[i++];
                document.getElementById('process-console').appendChild(d);
            } else {
                clearInterval(iv); closeModal('modal-processing'); showCert(work);
            }
        }, 500);
    }

    function showCert(work) {
        document.getElementById('cert-token').textContent = genHex(8);
        document.getElementById('cert-cred').textContent = (85 + Math.random()*14).toFixed(1) + '%';
        document.getElementById('cert-market').textContent = '$' + (500 + Math.random()*2000).toFixed(2);
        openModal('modal-cert');
        document.getElementById('cert-done-btn').onclick = () => {
            closeModal('modal-cert');
            postedWorks.unshift({ id:crypto.randomUUID(), title:work.title, ownership:'owned', token:genHex(8), cred:92, priceHistory:[1200] });
            ongoingWorks = ongoingWorks.filter(x => x.id !== pendingSubmitId);
            updateGlobalStats(); renderOngoing(); document.querySelector('[data-tab="posted"]').click();
        };
    }

    setInterval(renderOngoing, 1000); updateGlobalStats(); renderOngoing();
});
