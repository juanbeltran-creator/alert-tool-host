(function () {
    try {
        // Evitar reinyección si ya existe
        if (window.__ALERT_TOOL_PANEL__) {
            console.log("Alert tool: panel ya presente.");
            return;
        }
        window.__ALERT_TOOL_PANEL__ = true;

        // Si ya existe un panel previo, eliminarlo
        const oldPanel = document.getElementById("alertToolPanel");
        if (oldPanel) oldPanel.remove();

        // ============================
        // Crear panel principal
        // ============================
        const panel = document.createElement("div");
        panel.id = "alertToolPanel";
        panel.style.position = "fixed";
        panel.style.top = "20px";
        panel.style.right = "20px";
        panel.style.width = "320px";
        panel.style.background = "white";
        panel.style.border = "1px solid #ccc";
        panel.style.padding = "12px";
        panel.style.zIndex = "2147483647"; // max z-index
        panel.style.borderRadius = "8px";
        panel.style.boxShadow = "0 2px 12px rgba(0,0,0,0.25)";
        panel.style.fontFamily = "Arial, sans-serif";
        panel.style.fontSize = "13px";
        panel.style.color = "#111";

        document.body.appendChild(panel);

        function setPanelHTML(html) {
            panel.innerHTML = html;
        }

        // ============================
        // FUNCIÓN: Asignar alertas
        // ============================
        function assignAlerts(keyword) {
            let assigned = 0;
            const rows = document.querySelectorAll("table tbody tr");
            rows.forEach(row => {
                const text = row.innerText.toLowerCase();
                if (keyword && !text.includes(keyword)) return;
                const btn = row.querySelector('button[data-testid=\"assign-to-me-button\"]');
                if (btn) { btn.click(); assigned++; }
            });
            alert(`✔ ${assigned} alertas asignadas.`);
        }

        // ============================
        // FUNCIÓN: Cerrar alertas POR PALABRA CLAVE
        // ============================
        async function closeAlerts(keyword) {
            let closed = 0;
            const rows = document.querySelectorAll("table tbody tr");
            for (const row of rows) {
                const text = row.innerText.toLowerCase();
                if (keyword && !text.includes(keyword)) continue;
                const menuBtn = row.querySelector('.MuiIconButton-root, svg.MuiSvgIcon-root');
                if (!menuBtn) continue;
                // click on the element that opens the menu
                menuBtn.click();
                await new Promise(r => setTimeout(r, 180));
                const closeOption = [...document.querySelectorAll(\".MuiTypography-root, span, li\")]
                    .find(el => el.innerText && el.innerText.trim().toLowerCase() === \"close\");
                if (closeOption) {
                    closeOption.click();
                    closed++;
                }
                await new Promise(r => setTimeout(r, 250));
            }
            alert(`✔ ${closed} alertas cerradas.`);
        }

        // ============================
        // FUNCIÓN: Cerrar alertas ASIGNADAS
        // ============================
        async function closeAssignedAlerts() {
            let closed = 0;
            const rows = document.querySelectorAll(\"table tbody tr\");
            for (const row of rows) {
                // Si tiene el botón assign, está *no* asignada → saltar
                const hasAssignBtn = row.querySelector('button[data-testid=\"assign-to-me-button\"]');
                if (hasAssignBtn) continue;
                const menuBtn = row.querySelector('.MuiIconButton-root, svg.MuiSvgIcon-root');
                if (!menuBtn) continue;
                menuBtn.click();
                await new Promise(r => setTimeout(r, 150));
                const closeOption = [...document.querySelectorAll(\".MuiTypography-root, span, li\")]
                    .find(el => el.innerText && el.innerText.trim().toLowerCase() === \"close\");
                if (closeOption) {
                    closeOption.click();
                    closed++;
                }
                await new Promise(r => setTimeout(r, 200));
            }
            alert(`✔ ${closed} alertas asignadas fueron cerradas.`);
        }

        // ============================
        // MENÚ PRINCIPAL
        // ============================
        function showMainMenu() {
            setPanelHTML(`
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong>Herramienta de Alertas</strong>
                  <button id="closePanel" title="Cerrar panel" style="border:none; background:transparent; font-size:14px; cursor:pointer;">✕</button>
                </div>
                <hr style="margin:8px 0;">
                <div style="display:flex; flex-direction:column; gap:8px;">
                  <button id="assignBtn" style="padding:8px;">Asignar alertas (por palabra)</button>
                  <button id="closeByWordBtn" style="padding:8px;">Cerrar alertas (por palabra)</button>
                  <button id="closeAssignedBtn" style="padding:8px; background:#3498db; color:white;">Cerrar alertas asignadas</button>
                  <button id="assignAllBtn" style="padding:8px;">Asignar todas (sin palabra)</button>
                  <button id="closeAllBtn" style="padding:8px;">Cerrar todas (sin palabra)</button>
                </div>
                <div style="margin-top:10px; font-size:12px; color:#666;">
                  <div style="margin-bottom:6px;"><b>Instrucciones:</b> usa 'Asignar alertas' e ingresa una palabra clave; o usa 'Cerrar alertas asignadas' para cerrar solo las que ya están a tu nombre.</div>
                </div>
            `);

            document.getElementById('closePanel').onclick = () => { panel.remove(); window.__ALERT_TOOL_PANEL__ = false; };
            document.getElementById('assignBtn').onclick = showAssignMenu;
            document.getElementById('closeByWordBtn').onclick = showCloseMenu;
            document.getElementById('closeAssignedBtn').onclick = async () => { await closeAssignedAlerts(); showMainMenu(); };
            document.getElementById('assignAllBtn').onclick = () => { assignAlerts(''); showMainMenu(); };
            document.getElementById('closeAllBtn').onclick = async () => { await closeAlerts(''); showMainMenu(); };
        }

        // ============================
        // MENÚ ASIGNAR
        // ============================
        function showAssignMenu() {
            setPanelHTML(`
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong>Asignar alertas</strong>
                  <button id="backAssign" title="Volver" style="border:none; background:transparent; font-size:14px; cursor:pointer;">←</button>
                </div>
                <hr style="margin:8px 0;">
                <div>
                  <input id="assignKeyword" placeholder="Palabra clave" style="width:100%; padding:8px; box-sizing:border-box;">
                  <div style="height:8px"></div>
                  <button id="confirmAssign" style="width:100%; padding:8px;">Asignar</button>
                </div>
            `);

            document.getElementById('backAssign').onclick = showMainMenu;
            document.getElementById('confirmAssign').onclick = () => {
                const kw = (document.getElementById('assignKeyword').value || '').toLowerCase().trim();
                assignAlerts(kw);
                showMainMenu();
            };
        }

        // ============================
        // MENÚ CERRAR POR PALABRA
        // ============================
        function showCloseMenu() {
            setPanelHTML(`
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong>Cerrar alertas</strong>
                  <button id="backClose" title="Volver" style="border:none; background:transparent; font-size:14px; cursor:pointer;">←</button>
                </div>
                <hr style="margin:8px 0;">
                <div>
                  <input id="closeKeyword" placeholder="Palabra clave" style="width:100%; padding:8px; box-sizing:border-box;">
                  <div style="height:8px"></div>
                  <button id="confirmClose" style="width:100%; padding:8px;">Cerrar</button>
                </div>
            `);

            document.getElementById('backClose').onclick = showMainMenu;
            document.getElementById('confirmClose').onclick = async () => {
                const kw = (document.getElementById('closeKeyword').value || '').toLowerCase().trim();
                await closeAlerts(kw);
                showMainMenu();
            };
        }

        // Inicializar menú
        showMainMenu();

    } catch (err) {
        console.error("Alert tool error:", err);
        alert("Error al cargar la herramienta de alertas: " + err.message);
    }
})();