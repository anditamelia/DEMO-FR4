// Kunci penyimpanan di localStorage
const STORAGE_KEY = 'sakuku_transaksi_data';

// Mengambil elemen-elemen DOM yang dibutuhkan
const form = document.getElementById('transaction-form');
const keteranganInput = document.getElementById('keterangan');
const nominalInput = document.getElementById('nominal');
const jenisInput = document.getElementById('jenis');
const tanggalInput = document.getElementById('tanggal');

const totalPemasukanEl = document.getElementById('total-pemasukan');
const totalPengeluaranEl = document.getElementById('total-pengeluaran');
const sisaSaldoEl = document.getElementById('sisa-saldo');

const transactionListEl = document.getElementById('transaction-list');
const emptyMessageEl = document.getElementById('empty-message');

// Memuat daftar transaksi dari localStorage atau membuat array kosong jika belum ada
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// Fungsi untuk memformat angka ke format mata uang Rupiah
function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(angka);
}

// Fungsi untuk menyimpan array transaksi ke localStorage
function saveToLocalStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// Fungsi untuk menghitung dan memperbarui ringkasan keuangan di bagian atas
function updateSummary() {
    let totalPemasukan = 0;
    let totalPengeluaran = 0;

    transactions.forEach((item) => {
        if (item.jenis === 'pemasukan') {
            totalPemasukan += item.nominal;
        } else if (item.jenis === 'pengeluaran') {
            totalPengeluaran += item.nominal;
        }
    });

    const sisaSaldo = totalPemasukan - totalPengeluaran;

    totalPemasukanEl.textContent = formatRupiah(totalPemasukan);
    totalPengeluaranEl.textContent = formatRupiah(totalPengeluaran);
    sisaSaldoEl.textContent = formatRupiah(sisaSaldo);
}

// Fungsi untuk menampilkan daftar transaksi ke dalam tabel HTML
function renderTransactions() {
    // Bersihkan isi tabel sebelum dirender ulang
    transactionListEl.innerHTML = '';

    // Tampilkan atau sembunyikan pesan jika data kosong
    if (transactions.length === 0) {
        emptyMessageEl.style.display = 'block';
    } else {
        emptyMessageEl.style.display = 'none';
    }

    // Urutkan transaksi dari tanggal terbaru ke terlama
    const sortedTransactions = [...transactions].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

    sortedTransactions.forEach((item) => {
        const row = document.createElement('tr');

        // Kolom Tanggal
        const tdTanggal = document.createElement('td');
        tdTanggal.textContent = item.tanggal;

        // Kolom Keterangan (menggunakan textContent agar aman dari injeksi HTML)
        const tdKeterangan = document.createElement('td');
        tdKeterangan.textContent = item.keterangan;

        // Kolom Jenis dengan badge warna
        const tdJenis = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = `badge badge-${item.jenis}`;
        badge.textContent = item.jenis;
        tdJenis.appendChild(badge);

        // Kolom Nominal
        const tdNominal = document.createElement('td');
        tdNominal.textContent = formatRupiah(item.nominal);

        // Kolom Aksi (Tombol Hapus)
        const tdAksi = document.createElement('td');
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete';
        deleteBtn.textContent = 'Hapus';
        deleteBtn.type = 'button';
        deleteBtn.addEventListener('click', () => deleteTransaction(item.id));
        tdAksi.appendChild(deleteBtn);

        // Gabungkan semua kolom ke dalam baris tabel
        row.appendChild(tdTanggal);
        row.appendChild(tdKeterangan);
        row.appendChild(tdJenis);
        row.appendChild(tdNominal);
        row.appendChild(tdAksi);

        transactionListEl.appendChild(row);
    });

    // Perbarui ringkasan setiap kali daftar dirender ulang
    updateSummary();
}

// Fungsi untuk menambah transaksi baru saat formulir dikirim
function addTransaction(event) {
    event.preventDefault();

    const keterangan = keteranganInput.value.trim();
    const nominal = parseFloat(nominalInput.value);
    const jenis = jenisInput.value;
    const tanggal = tanggalInput.value;

    // Validasi input dasar
    if (!keterangan || isNaN(nominal) || nominal <= 0 || !tanggal) {
        alert('Mohon lengkapi semua kolom dengan benar.');
        return;
    }

    // Objek transaksi baru dengan ID unik berbasis timestamp
    const newTransaction = {
        id: Date.now(),
        keterangan,
        nominal,
        jenis,
        tanggal
    };

    transactions.push(newTransaction);
    saveToLocalStorage();
    renderTransactions();

    // Reset formulir dan kembalikan tanggal default ke hari ini
    form.reset();
    setDefaultDate();
}

// Fungsi untuk menghapus transaksi berdasarkan ID
function deleteTransaction(id) {
    transactions = transactions.filter((item) => item.id !== id);
    saveToLocalStorage();
    renderTransactions();
}

// Fungsi untuk mengatur nilai awal input tanggal menjadi tanggal hari ini
function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    tanggalInput.value = today;
}

// Mendaftarkan event listener saat formulir disubmit
form.addEventListener('submit', addTransaction);

// Inisialisasi aplikasi saat halaman pertama kali dimuat
setDefaultDate();
renderTransactions();