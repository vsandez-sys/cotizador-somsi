let ivaActive = true;

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('currentDate').innerText = new Date().toLocaleDateString();
    setupListeners();
    addRow();
});

function setupListeners() {
    document.getElementById('btnToggleIva').addEventListener('click', function() {
        ivaActive = !ivaActive;
        this.innerText = ivaActive ? "Quitar IVA" : "Aplicar IVA";
        document.getElementById('ivaRow').style.display = ivaActive ? 'flex' : 'none';
        calculateTotal();
    });

    document.getElementById('btnToggleNotes').addEventListener('click', function() {
        const section = document.getElementById('sectionNotes');
        section.classList.toggle('d-none');
    });

    document.getElementById('ivaPercent').addEventListener('input', calculateTotal);
}

function addRow() {
    const tbody = document.getElementById('itemsBody');
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td><input type="text" class="form-control form-control-sm editable-flat" placeholder="Código"></td>
        <td><input type="text" class="form-control form-control-sm editable-flat" placeholder="Descripción"></td>
        <td><input type="text" class="form-control form-control-sm editable-flat text-center" value="PZA"></td>
        <td><input type="number" class="form-control form-control-sm editable-flat qty text-center" value="1" oninput="calculateTotal()"></td>
        <td><input type="number" class="form-control form-control-sm editable-flat price text-end" value="0.00" oninput="calculateTotal()"></td>
        <td class="text-end fw-bold row-subtotal">$0.00</td>
        <td class="no-pdf text-center"><button class="btn btn-link text-danger p-0" onclick="removeRow(this)">✕</button></td>
    `;
    tbody.appendChild(tr);
    calculateTotal();
}

function removeRow(btn) {
    btn.closest('tr').remove();
    calculateTotal();
}

function calculateTotal() {
    let subtotal = 0;
    document.querySelectorAll('#itemsBody tr').forEach(row => {
        const q = parseFloat(row.querySelector('.qty').value) || 0;
        const p = parseFloat(row.querySelector('.price').value) || 0;
        const totalRow = q * p;
        row.querySelector('.row-subtotal').innerText = `$${totalRow.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
        subtotal += totalRow;
    });

    const ivaPct = parseFloat(document.getElementById('ivaPercent').value) || 0;
    const ivaVal = ivaActive ? (subtotal * (ivaPct / 100)) : 0;
    const total = subtotal + ivaVal;

    document.getElementById('subtotalDisplay').innerText = `$${subtotal.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
    document.getElementById('ivaLabel').innerText = ivaPct;
    document.getElementById('ivaDisplay').innerText = `$${ivaVal.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
    document.getElementById('totalDisplay').innerText = `$${total.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
}

function exportToPDF() {
    const element = document.getElementById('cotizacion-container');
    const folio = document.getElementById('folioCotizacion').value;

    const opt = {
        margin: [10, 10, 10, 10],
        filename: `SOMSI_${folio}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
            scale: 2, 
            useCORS: true, 
            scrollY: 0 // FIX: Elimina espacio blanco arriba
        },
        jsPDF: { unit: 'mm', format: 'letter', orientation: 'portrait' }
    };

    const noPdf = document.querySelectorAll('.no-pdf');
    noPdf.forEach(el => el.style.visibility = 'hidden');

    html2pdf().set(opt).from(element).save().then(() => {
        noPdf.forEach(el => el.style.visibility = 'visible');
    });
}

function resetForm() {
    if(confirm("¿Limpiar cotización?")) location.reload();
}