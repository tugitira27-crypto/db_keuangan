// Mengambil elemen DOM
const expenseForm = document.getElementById('expense-form');
const dateInput = document.getElementById('date');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeInput = document.getElementById('type');
const transactionList = document.getElementById('transaction-list');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const balanceEl = document.getElementById('balance');
const clearAllBtn = document.getElementById('clear-all-btn');

// Set tanggal default ke hari ini pada input date
if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
}

// Mengambil data transaksi dari LocalStorage (atau array kosong jika belum ada)
let transactions = JSON.parse(localStorage.getItem('keuangan_transactions')) || [];

// Fungsi untuk menyimpan ke LocalStorage
function saveToLocalStorage() {
    localStorage.setItem('keuangan_transactions', JSON.stringify(transactions));
}

// Fungsi format tanggal untuk tampilan
function formatDateDisplay(dateString) {
    if (!dateString) return '-';
    const parts = dateString.split('-');
    if (parts.length === 3) {
        // yyyy-mm-dd
        const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
        return dateObj.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    }
    return dateString;
}

// Fungsi untuk memperbarui tampilan riwayat dan ringkasan
function updateUI() {
    transactionList.innerHTML = '';

    let totalIncome = 0;
    let totalExpense = 0;

    if (transactions.length === 0) {
        transactionList.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #888; padding: 20px;">
                    Belum ada transaksi. Tambahkan transaksi pertama Anda di atas!
                </td>
            </tr>
        `;
    } else {
        transactions.forEach((transaction, index) => {
            const tr = document.createElement('tr');
            
            if (transaction.type === 'Income') {
                totalIncome += transaction.amount;
            } else {
                totalExpense += transaction.amount;
            }

            const badgeClass = transaction.type === 'Income' ? 'badge-income' : 'badge-expense';
            const typeLabel = transaction.type === 'Income' ? 'Kas Masuk' : 'Kas Keluar';
            const displayDate = formatDateDisplay(transaction.rawDate || transaction.date);

            tr.innerHTML = `
                <td>${displayDate}</td>
                <td>${transaction.description}</td>
                <td><span class="${badgeClass}">${typeLabel}</span></td>
                <td>Rp ${transaction.amount.toLocaleString('id-ID')}</td>
                <td><button class="btn-delete" onclick="deleteTransaction(${index})">Hapus</button></td>
            `;
            transactionList.appendChild(tr);
        });
    }

    const netBalance = totalIncome - totalExpense;

    totalIncomeEl.textContent = totalIncome.toLocaleString('id-ID');
    totalExpenseEl.textContent = totalExpense.toLocaleString('id-ID');
    balanceEl.textContent = netBalance.toLocaleString('id-ID');

    if (netBalance >= 0) {
        balanceEl.className = 'positive';
    } else {
        balanceEl.className = 'negative';
    }
}

// Handler Submit Form
expenseForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const selectedDate = dateInput.value;
    const description = descriptionInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const type = typeInput.value;

    if (!selectedDate || !description || isNaN(amount) || amount <= 0) return;

    const newTransaction = {
        id: Date.now(),
        rawDate: selectedDate,
        date: formatDateDisplay(selectedDate),
        description,
        amount,
        type
    };

    transactions.push(newTransaction);
    saveToLocalStorage();
    updateUI();

    // Reset Form Input
    descriptionInput.value = '';
    amountInput.value = '';
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
});

// Fungsi Hapus Transaksi Tunggal
function deleteTransaction(index) {
    if (confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
        transactions.splice(index, 1);
        saveToLocalStorage();
        updateUI();
    }
}

// Handler Hapus Semua Data
clearAllBtn.addEventListener('click', function() {
    if (transactions.length === 0) {
        alert('Belum ada transaksi untuk dihapus.');
        return;
    }
    if (confirm('Apakah Anda yakin ingin menghapus SELURUH transaksi? Data tidak dapat dikembalikan.')) {
        transactions = [];
        saveToLocalStorage();
        updateUI();
    }
});

// Inisialisasi Tampilan Pertama Kali
updateUI();
