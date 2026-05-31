// VeloxCar — scripts auxiliares

document.addEventListener('DOMContentLoaded', function () {
    lucide.createIcons();
    initPlacasMask();
    initCpfMask();
    initTelefoneMask();
    initServicoSelector();
    autoCloseAlerts();
    initHorarios();   // ← novo: inicializa busca de horários se a página tiver o select
});

/* ========== HORÁRIOS ========== */
const HORARIOS_FIXOS = ['08:00','09:00','10:00','11:00','13:00','14:00','15:00','16:00','17:00'];

function initHorarios() {
    const servicoSel = document.getElementById('servicoIdInput');
    const dataInput  = document.getElementById('dataInput');
    const horarioSel = document.getElementById('horarioSelect');
    if (!servicoSel || !dataInput || !horarioSel) return; // página não tem o form de agendamento

    // Dispara ao mudar serviço ou data
    servicoSel.addEventListener('change', buscarHorarios);
    dataInput.addEventListener('change', buscarHorarios);

    // Se já tiver serviço E data pré-preenchidos (edição / volta de erro), busca imediatamente
    if (servicoSel.value && dataInput.value) {
        buscarHorarios();
    }
}

function buscarHorarios() {
    const servicoId = document.getElementById('servicoIdInput').value;
    const dataVal   = document.getElementById('dataInput').value;
    const sel       = document.getElementById('horarioSelect');
    const hint      = document.getElementById('horarioHint');

    if (!servicoId || !dataVal) return;

    // Valida ano com 4 dígitos (evita datas como "111111-11-11")
    const ano = dataVal.split('-')[0];
    if (!ano || ano.length !== 4) {
        sel.innerHTML = '<option value="">Data inválida</option>';
        return;
    }

    sel.innerHTML = '<option value="">Buscando horários...</option>';
    sel.disabled = true;
    if (hint) hint.style.display = 'none';

    fetch('/agendamento/horarios-disponiveis?servicoId=' + encodeURIComponent(servicoId) + '&data=' + dataVal, {
        headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
    })
    .then(function(res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
    })
    .then(function(horarios) {
        sel.disabled = false;
        preencherHorarios(sel, horarios.length > 0 ? horarios : HORARIOS_FIXOS);
    })
    .catch(function(err) {
        console.warn('Falha ao buscar horários, usando fallback:', err);
        sel.disabled = false;
        preencherHorarios(sel, HORARIOS_FIXOS);
    });
}

function preencherHorarios(sel, lista) {
    sel.innerHTML = '<option value="">Selecione um horário</option>';
    lista.forEach(function(h) {
        var opt = document.createElement('option');
        opt.value = h;
        opt.textContent = h;
        sel.appendChild(opt);
    });
}

/* ========== VALIDAÇÃO DO FORM ========== */
// exposta globalmente para o onsubmit do form
window.validarForm = function() {
    var servicoId = document.getElementById('servicoIdInput') && document.getElementById('servicoIdInput').value;
    var dataVal   = document.getElementById('dataInput') && document.getElementById('dataInput').value;
    var horario   = document.getElementById('horarioSelect') && document.getElementById('horarioSelect').value;

    if (!servicoId) { alert('Selecione um serviço.'); return false; }
    if (!dataVal)   { alert('Selecione uma data.'); return false; }
    if (!horario)   { alert('Selecione um horário disponível.'); return false; }

    // Se "outra placa" foi escolhida, move o valor digitado para o select
    var placaSelect = document.getElementById('placaSelect');
    if (placaSelect && placaSelect.value === '__outra__') {
        var outraInput = document.getElementById('outraPlacaInput');
        var val = outraInput ? outraInput.value.trim().toUpperCase() : '';
        if (!val) { alert('Informe a placa do veículo.'); return false; }
        var opt = document.createElement('option');
        opt.value = val; opt.selected = true;
        placaSelect.appendChild(opt);
        placaSelect.value = val;
    }
    return true;
};

window.mostrarOutraPlaca = function(selectEl) {
    var input = document.getElementById('outraPlacaInput');
    if (!input) return;
    if (selectEl.value === '__outra__') {
        input.style.display = 'block';
        input.required = true;
        input.focus();
    } else {
        input.style.display = 'none';
        input.required = false;
        input.value = '';
    }
};

/* ========== MÁSCARAS ========== */
function initPlacasMask() {
    document.querySelectorAll('input[id^="outraPlaca"], input[name="placa"]').forEach(function(el) {
        el.addEventListener('input', function() {
            el.value = el.value.toUpperCase().replace(/[^A-Z0-9\-]/g, '');
        });
    });
}

function initCpfMask() {
    var cpfInput = document.querySelector('input[name="cpf"]');
    if (!cpfInput) return;
    cpfInput.addEventListener('input', function() {
        var v = cpfInput.value.replace(/\D/g, '');
        if (v.length > 11) v = v.slice(0, 11);
        v = v.replace(/(\d{3})(\d)/, '$1.$2');
        v = v.replace(/(\d{3})(\d)/, '$1.$2');
        v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        cpfInput.value = v;
    });
}

function initTelefoneMask() {
    var tel = document.querySelector('input[name="telefone"]');
    if (!tel) return;
    tel.addEventListener('input', function() {
        var v = tel.value.replace(/\D/g, '');
        if (v.length > 11) v = v.slice(0, 11);
        if (v.length > 6) v = '(' + v.slice(0,2) + ') ' + v.slice(2,7) + '-' + v.slice(7);
        else if (v.length > 2) v = '(' + v.slice(0,2) + ') ' + v.slice(2);
        tel.value = v;
    });
}

function initServicoSelector() {
    document.querySelectorAll('.servico-selecionavel').forEach(function(card) {
        card.addEventListener('click', function() {
            document.querySelectorAll('.servico-selecionavel').forEach(function(c) {
                c.classList.remove('selecionado');
            });
            card.classList.add('selecionado');
            var input = document.getElementById('servicoIdInput');
            if (input) {
                input.value = card.dataset.id;
                buscarHorarios();
            }
        });
    });
}

function autoCloseAlerts() {
    setTimeout(function() {
        document.querySelectorAll('.alert.fade.show').forEach(function(alert) {
            var bsAlert = bootstrap.Alert.getOrCreateInstance(alert);
            if (bsAlert) bsAlert.close();
        });
    }, 5000);
}

function adicionarPlaca() {
    var container = document.getElementById('placasContainer');
    if (!container) return;
    var idx = container.querySelectorAll('.input-group').length;
    var div = document.createElement('div');
    div.className = 'input-group mb-2';
    div.innerHTML =
        '<span class="input-group-text"><i data-lucide="car" style="width:14px;height:14px;"></i></span>' +
        '<input type="text" name="placas[' + idx + ']" class="form-control" ' +
        'placeholder="Ex: ABC-1234" maxlength="8" style="text-transform:uppercase;"/>' +
        '<button type="button" class="input-group-text border-start-0" ' +
        'onclick="this.closest(\'.input-group\').remove()" style="cursor:pointer;">' +
        '<i data-lucide="x" style="width:14px;height:14px;color:#b52a2a;"></i></button>';
    container.appendChild(div);
    lucide.createIcons();
}
