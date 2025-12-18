// src/components/ProductList.jsx

import React, { useState, useEffect } from 'react';
import api from '../services/api';

const ProductList = ({ authToken, user, onLogout }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: ''
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get('/products');

            if (Array.isArray(response.data)) {
                setProducts(response.data);
            } else {
                console.error("API Error: Data produk bukan array.", response.data);
                setProducts([]);
            }
        } catch (err) {
            console.error("Gagal mengambil produk:", err);
            setError('Gagal memuat produk. Cek koneksi server Laravel.');
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!authToken) {
            alert('Error 401: Anda tidak login.');
            return;
        }

        try {
            let response;
            if (currentProduct) {
                response = await api.put(`/products/${currentProduct.id}`, formData);
            } else {
                response = await api.post('/products', formData);
            }

            console.log('Operasi berhasil:', response.data.message);
            fetchProducts();
            closeModal();
        } catch (err) {
            console.error("Gagal menyimpan produk:", err.response ? err.response.data : err.message);
            alert(`Gagal menyimpan produk: ${err.response?.data?.message || 'Error API.'}`);
        }
    };

    const handleDelete = async (productId) => {
        if (!window.confirm('Apakah Anda yakin ingin menghapus produk ini?')) return;

        if (!authToken) {
            alert('Error 401: Anda tidak login.');
            return;
        }

        try {
            await api.delete(`/products/${productId}`);
            console.log('Produk berhasil dihapus.');
            fetchProducts();
        } catch (err) {
            console.error("Gagal menghapus produk:", err.response ? err.response.data : err.message);
            alert(`Gagal menghapus produk: ${err.response?.data?.message || 'Error API.'}`);
        }
    };

    const openModal = (product = null) => {
        setCurrentProduct(product);
        if (product) {
            setFormData({
                name: product.name,
                description: product.description || '',
                price: product.price,
                stock: product.stock
            });
        } else {
            setFormData({ name: '', description: '', price: '', stock: '' });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentProduct(null);
        setFormData({ name: '', description: '', price: '', stock: '' });
    };
    
    // --- KODE BARU: FUNGSI FORMAT RUPIAH DITAMBAHKAN DI SINI ---
    const formatRupiah = (number) => {
        const numericValue = parseFloat(number);
        if (isNaN(numericValue)) return 'Rp0';

        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(numericValue);
    };
    // -------------------------------------------------------------

    if (loading) return <p>Memuat produk...</p>;

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial' }}>

            {/* HEADER STYLE NEW */}
            <div style={{
                backgroundColor: '#fdf6e3',
                padding: '20px',
                marginBottom: '25px',
                borderRadius: '8px',
                border: '1px solid #e0d6b4',
                boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
            }}>
                <p style={{ fontFamily: 'Georgia, serif', fontSize: '20px', color: '#5a4633' }}>
                    📚 Selamat Datang, <b>{user?.name || 'Admin'}</b>
                </p>
                <button onClick={onLogout} style={buttonStyle('#b85c38')}>Logout</button>
            </div>


            {/* JUDUL */}
            <h2 style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontFamily: 'Georgia, serif',
                color: '#5a4633',
                fontSize: '26px',
                marginBottom: '10px'
            }}>
                📚 Katalog Buku
                {authToken && (
                    <button onClick={() => openModal()} style={buttonStyle('#4caf50')}>
                        + Tambah Buku
                    </button>
                )}
            </h2>

            <hr />

            {error && <p style={{ color: 'red' }}>⚠️ Error: {error}</p>}

            {products.length === 0 ? (
                <p>Tidak ada buku yang tersedia.</p>
            ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
                    <thead>
                        <tr>
                            <th style={tableHeaderStyle}>ID</th>
                            <th style={tableHeaderStyle}>Judul Buku</th>
                            <th style={tableHeaderStyle}>Deskripsi</th>
                            <th style={tableHeaderStyle}>Harga</th>
                            <th style={tableHeaderStyle}>Stok</th>
                            <th style={tableHeaderStyle}>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(product => (
                            <tr key={product.id} style={{ borderBottom: '1px solid #eee' }}>
                                <td style={tableCellStyle}>{product.id}</td>
                                <td style={tableCellStyle}>{product.name}</td>
                                <td style={tableCellStyle}>{product.description || '-'}</td>
                                {/* --- KODE YANG DIGANTI DENGAN formatRupiah() --- */}
                                <td style={tableCellStyle}>{formatRupiah(product.price * 1000)}</td>
                                {/* ----------------------------------------------- */}
                                <td style={tableCellStyle}>{product.stock}</td>
                                <td style={tableCellStyle}>
                                    {authToken && (
                                        <>
                                            <button onClick={() => openModal(product)} style={buttonStyle('#1976d2')}>Edit</button>
                                            <button onClick={() => handleDelete(product.id)} style={buttonStyle('#d32f2f')}>Hapus</button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {isModalOpen && (
                <Modal onClose={closeModal}>
                    <h3 style={{ fontFamily: 'Georgia, serif', color: '#5a4633' }}>
                        {currentProduct ? 'Edit Buku' : 'Tambah Buku Baru'}
                    </h3>

                    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '10px' }}>
                        <input type="text" name="name" placeholder="Judul Buku" value={formData.name} onChange={handleChange} required style={inputStyle} />
                        <textarea name="description" placeholder="Deskripsi Buku" value={formData.description} onChange={handleChange} rows="3" style={inputStyle} />
                        <input type="number" name="price" placeholder="Harga" value={formData.price} onChange={handleChange} required min="0" step="0.01" style={inputStyle} />
                        <input type="number" name="stock" placeholder="Stok" value={formData.stock} onChange={handleChange} required min="0" style={inputStyle} />

                        <button type="submit" style={buttonStyle('#4caf50')}>
                            {currentProduct ? 'Simpan Perubahan' : 'Tambah Buku'}
                        </button>
                    </form>
                </Modal>
            )}
        </div>
    );
};


// MODAL ==================================
const Modal = ({ children, onClose }) => {
    return (
        <div style={modalOverlayStyle}>
            <div style={modalContentStyle}>
                <button onClick={onClose} style={closeButtonStyle}>&times;</button>
                {children}
            </div>
        </div>
    );
};


// BOOKSTORE THEME STYLES ==================================

const tableHeaderStyle = {
    padding: '12px',
    borderBottom: '2px solid #d6c7b4',
    textAlign: 'left',
    backgroundColor: '#f3e9dd',
    fontWeight: 'bold',
    fontFamily: 'Georgia, serif',
    color: '#4c3b2a'
};

const tableCellStyle = {
    padding: '12px',
    borderBottom: '1px solid #eee',
    color: '#3a3a3a'
};

const inputStyle = {
    padding: '10px',
    border: '1px solid #ccbfa3',
    borderRadius: '6px',
    fontSize: '14px',
    backgroundColor: '#fffaf2'
};

// warna tombol bisa disesuaikan
const buttonStyle = (color) => ({
    padding: '8px 15px',
    backgroundColor: color,
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    marginRight: '6px'
});

const modalOverlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000
};

const modalContentStyle = {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '10px',
    minWidth: '350px',
    maxWidth: '90%',
    maxHeight: '90vh',
    overflow: 'auto',
    position: 'relative',
    boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
    border: '1px solid #e0d6b4'
};

const closeButtonStyle = {
    position: 'absolute',
    top: '10px',
    right: '10px',
    border: 'none',
    background: 'none',
    fontSize: '26px',
    cursor: 'pointer',
    color: '#999',
    fontWeight: 'bold'
};

export default ProductList;