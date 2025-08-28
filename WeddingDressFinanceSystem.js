import React, { useState, useEffect } from 'react';
import { PlusCircle, Users, TrendingUp, Calendar, User, Phone, Menu, X, ChevronDown, ChevronUp } from 'lucide-react';

const WeddingDressFinanceSystem = () => {
  const [customers, setCustomers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedCustomer, setExpandedCustomer] = useState(null);

  const [newCustomer, setNewCustomer] = useState({
    name: '',
    phone: '',
    deliveryDate: '',
    dressPrice: '',
    deposit: '',
    paidAmount: '',
    notes: ''
  });

  // localStorage'dan veri yükleme
  useEffect(() => {
    const savedCustomers = localStorage.getItem('wedding-customers');
    const savedTransactions = localStorage.getItem('wedding-transactions');
    
    if (savedCustomers) {
      setCustomers(JSON.parse(savedCustomers));
    }
    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions));
    }
  }, []);

  // Verileri localStorage'a kaydetme
  useEffect(() => {
    localStorage.setItem('wedding-customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('wedding-transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Müşteri ekleme
  const addCustomer = () => {
    if (!newCustomer.name || !newCustomer.phone) {
      alert('İsim ve telefon alanları zorunludur!');
      return;
    }

    const customer = {
      id: Date.now(),
      ...newCustomer,
      dressPrice: parseFloat(newCustomer.dressPrice) || 0,
      deposit: parseFloat(newCustomer.deposit) || 0,
      paidAmount: parseFloat(newCustomer.paidAmount) || 0,
      createdAt: new Date().toISOString(),
      remainingBalance: (parseFloat(newCustomer.dressPrice) || 0) - (parseFloat(newCustomer.paidAmount) || 0)
    };

    setCustomers(prev => [...prev, customer]);

    // Eğer alınan ücret varsa, işlem kaydı ekle
    if (customer.paidAmount > 0) {
      const transaction = {
        id: Date.now(),
        customerId: customer.id,
        customerName: customer.name,
        amount: customer.paidAmount,
        type: 'Alınan Ücret',
        date: new Date().toISOString(),
        description: `${customer.name} - Alınan Ücret`
      };
      setTransactions(prev => [...prev, transaction]);
    }

    // Formu temizle
    setNewCustomer({
      name: '',
      phone: '',
      deliveryDate: '',
      dressPrice: '',
      deposit: '',
      paidAmount: '',
      notes: ''
    });

    alert('Müşteri başarıyla eklendi!');
  };

  // Ödeme alma
  const addPayment = (customerId, amount, description = 'Ödeme') => {
    const payment = parseFloat(amount);
    if (!amount || amount.trim() === '' || isNaN(payment) || payment <= 0) {
      alert('Geçerli bir ödeme miktarı giriniz!');
      return;
    }

    const customer = customers.find(c => c.id === customerId);
    if (!customer) return;

    if (payment > customer.remainingBalance) {
      alert('Ödeme miktarı kalan borçtan fazla olamaz!');
      return;
    }

    const transaction = {
      id: Date.now() + Math.random(),
      customerId,
      customerName: customer.name,
      amount: payment,
      type: 'Ödeme',
      date: new Date().toISOString(),
      description: `${customer.name} - ${description}`
    };

    setTransactions(prev => [...prev, transaction]);

    // Müşterinin alınan ücretini ve kalan borcunu güncelle
    setCustomers(prev => prev.map(c => 
      c.id === customerId 
        ? { 
            ...c, 
            paidAmount: c.paidAmount + payment,
            remainingBalance: c.remainingBalance - payment 
          }
        : c
    ));

    alert(`₺${payment.toLocaleString('tr-TR')} ödeme başarıyla alındı!`);
  };

  // Gelir hesaplamaları
  const calculateRevenue = (period) => {
    const now = new Date();
    let startDate;

    switch (period) {
      case 'weekly':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        break;
      case 'monthly':
        startDate = new Date(now);
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'yearly':
        startDate = new Date(now);
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate = new Date(0);
    }

    return transactions
      .filter(t => new Date(t.date) >= startDate)
      .reduce((total, t) => total + t.amount, 0);
  };

  const weeklyRevenue = calculateRevenue('weekly');
  const monthlyRevenue = calculateRevenue('monthly');
  const yearlyRevenue = calculateRevenue('yearly');
  const totalRevenue = transactions.reduce((total, t) => total + t.amount, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-black p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold">Burcu Yürekli Moda Evi</h1>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-md hover:bg-yellow-600"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-black shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'dashboard'
                  ? 'border-yellow-500 text-yellow-500'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <TrendingUp className="inline w-4 h-4 mr-2" />
              Finansal Özet
            </button>
            <button
              onClick={() => setActiveTab('customers')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'customers'
                  ? 'border-yellow-500 text-yellow-500'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <Users className="inline w-4 h-4 mr-2" />
              Müşteri İşlemleri
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-2">
              <button
                onClick={() => {
                  setActiveTab('dashboard');
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left py-3 px-4 rounded-md ${
                  activeTab === 'dashboard'
                    ? 'bg-yellow-500 text-black font-medium'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                }`}
              >
                <TrendingUp className="inline w-4 h-4 mr-3" />
                Finansal Özet
              </button>
              <button
                onClick={() => {
                  setActiveTab('customers');
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left py-3 px-4 rounded-md ${
                  activeTab === 'customers'
                    ? 'bg-yellow-500 text-black font-medium'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                }`}
              >
                <Users className="inline w-4 h-4 mr-3" />
                Müşteri İşlemleri
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-3 sm:p-4 lg:p-6">
        {activeTab === 'dashboard' && (
          <div>
            {/* Gelir Kartları */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 lg:mb-8">
              <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border-l-4 border-yellow-500">
                <div className="flex items-center">
                  <div className="text-xl sm:text-2xl">📊</div>
                  <div className="ml-3 sm:ml-4">
                    <p className="text-xs sm:text-sm font-medium text-gray-600">Haftalık Gelir</p>
                    <p className="text-lg sm:text-xl lg:text-2xl font-bold text-yellow-600">₺{weeklyRevenue.toLocaleString('tr-TR')}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border-l-4 border-black">
                <div className="flex items-center">
                  <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-black" />
                  <div className="ml-3 sm:ml-4">
                    <p className="text-xs sm:text-sm font-medium text-gray-600">Aylık Gelir</p>
                    <p className="text-lg sm:text-xl lg:text-2xl font-bold text-black">₺{monthlyRevenue.toLocaleString('tr-TR')}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border-l-4 border-gray-700">
                <div className="flex items-center">
                  <TrendingUp className="h-6 w-6 sm:h-8 sm:w-8 text-gray-700" />
                  <div className="ml-3 sm:ml-4">
                    <p className="text-xs sm:text-sm font-medium text-gray-600">Yıllık Gelir</p>
                    <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-700">₺{yearlyRevenue.toLocaleString('tr-TR')}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border-l-4 border-yellow-500">
                <div className="flex items-center">
                  <div className="text-xl sm:text-2xl">💰</div>
                  <div className="ml-3 sm:ml-4">
                    <p className="text-xs sm:text-sm font-medium text-gray-600">Toplam Gelir</p>
                    <p className="text-lg sm:text-xl lg:text-2xl font-bold text-yellow-600">₺{totalRevenue.toLocaleString('tr-TR')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Son İşlemler */}
            <div className="bg-white rounded-lg shadow-md">
              <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">Son İşlemler</h3>
              </div>
              <div className="p-4 sm:p-6">
                {transactions.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Henüz işlem kaydı bulunmuyor.</p>
                ) : (
                  <div className="space-y-3">
                    {transactions.slice(-10).reverse().map((transaction) => (
                      <div key={transaction.id} className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-3 sm:p-4 bg-gray-50 rounded-lg space-y-2 sm:space-y-0">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 text-sm sm:text-base">{transaction.description}</p>
                          <p className="text-xs sm:text-sm text-gray-500">{new Date(transaction.date).toLocaleString('tr-TR')}</p>
                        </div>
                        <div className="text-left sm:text-right">
                          <p className="font-bold text-yellow-600 text-sm sm:text-base">₺{transaction.amount.toLocaleString('tr-TR')}</p>
                          <p className="text-xs sm:text-sm text-gray-500">{transaction.type}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="space-y-6 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-8">
            {/* Yeni Müşteri Formu */}
            <div className="bg-white rounded-lg shadow-md">
              <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center">
                  <PlusCircle className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-yellow-500" />
                  Yeni Gelin Kaydı
                </h3>
              </div>
              <div className="p-4 sm:p-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="w-4 h-4 inline mr-1" />
                      Gelin Adı *
                    </label>
                    <input
                      type="text"
                      value={newCustomer.name}
                      onChange={(e) => setNewCustomer({...newCustomer, name: e.target.value})}
                      className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-base"
                      placeholder="Gelin adını giriniz"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="w-4 h-4 inline mr-1" />
                      Telefon *
                    </label>
                    <input
                      type="tel"
                      value={newCustomer.phone}
                      onChange={(e) => setNewCustomer({...newCustomer, phone: e.target.value})}
                      className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-base"
                      placeholder="0555 123 45 67"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      Teslim Tarihi
                    </label>
                    <input
                      type="date"
                      value={newCustomer.deliveryDate}
                      onChange={(e) => setNewCustomer({...newCustomer, deliveryDate: e.target.value})}
                      className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-base"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Gelinlik Fiyatı (₺)
                      </label>
                      <input
                        type="number"
                        value={newCustomer.dressPrice}
                        onChange={(e) => setNewCustomer({...newCustomer, dressPrice: e.target.value})}
                        className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-base"
                        placeholder="0"
                        min="0"
                        inputMode="numeric"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Depozito (₺)
                      </label>
                      <input
                        type="number"
                        value={newCustomer.deposit}
                        onChange={(e) => setNewCustomer({...newCustomer, deposit: e.target.value})}
                        className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-base"
                        placeholder="0"
                        min="0"
                        inputMode="numeric"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      İlk Alınan Ücret (₺)
                    </label>
                    <input
                      type="number"
                      value={newCustomer.paidAmount}
                      onChange={(e) => setNewCustomer({...newCustomer, paidAmount: e.target.value})}
                      className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-base"
                      placeholder="0"
                      min="0"
                      inputMode="numeric"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Notlar</label>
                    <textarea
                      value={newCustomer.notes}
                      onChange={(e) => setNewCustomer({...newCustomer, notes: e.target.value})}
                      rows={3}
                      className="w-full px-3 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-base"
                      placeholder="Özel notlar..."
                    />
                  </div>

                  <button
                    onClick={addCustomer}
                    className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-black py-4 px-4 rounded-md hover:from-yellow-600 hover:to-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 font-bold text-base sm:text-lg"
                  >
                    Müşteriyi Kaydet
                  </button>
                </div>
              </div>
            </div>

            {/* Müşteri Listesi */}
            <div className="bg-white rounded-lg shadow-md">
              <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-yellow-500" />
                  Müşteri Listesi ({customers.length})
                </h3>
              </div>
              <div className="p-4 sm:p-6 max-h-96 overflow-y-auto">
                {customers.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Henüz müşteri kaydı bulunmuyor.</p>
                ) : (
                  <div className="space-y-4">
                    {customers.map((customer) => (
                      <div key={customer.id} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900 text-sm sm:text-base truncate">{customer.name}</h4>
                            <p className="text-xs sm:text-sm text-gray-600 truncate">{customer.phone}</p>
                            {customer.deliveryDate && (
                              <p className="text-xs sm:text-sm text-gray-500">
                                Teslim: {new Date(customer.deliveryDate).toLocaleDateString('tr-TR')}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => setExpandedCustomer(expandedCustomer === customer.id ? null : customer.id)}
                            className="ml-2 p-1 text-gray-400 hover:text-gray-600"
                          >
                            {expandedCustomer === customer.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </button>
                        </div>

                        {/* Collapsed View - Financial Summary */}
                        <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm mb-3">
                          <div>
                            <span className="text-gray-600">Fiyat: </span>
                            <span className="font-medium">₺{customer.dressPrice.toLocaleString('tr-TR')}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Alınan: </span>
                            <span className="font-medium text-yellow-600">₺{customer.paidAmount.toLocaleString('tr-TR')}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Depozito: </span>
                            <span className="font-medium">₺{customer.deposit.toLocaleString('tr-TR')}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Kalan: </span>
                            <span className={`font-bold ${customer.remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                              ₺{customer.remainingBalance.toLocaleString('tr-TR')}
                            </span>
                          </div>
                        </div>

                        {/* Expanded Details */}
                        {expandedCustomer === customer.id && customer.notes && (
                          <div className="mb-3 p-3 bg-gray-50 rounded">
                            <p className="text-xs sm:text-sm text-gray-700">{customer.notes}</p>
                          </div>
                        )}
                        
                        {/* Payment Section */}
                        {customer.remainingBalance > 0 && (
                          <div className="space-y-2">
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                type="number"
                                placeholder="Ödeme miktarı"
                                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                min="0"
                                max={customer.remainingBalance}
                                id={`payment-${customer.id}`}
                                inputMode="numeric"
                              />
                              <button
                                onClick={() => {
                                  const input = document.getElementById(`payment-${customer.id}`);
                                  if (input.value) {
                                    addPayment(customer.id, input.value);
                                    input.value = '';
                                  } else {
                                    alert('Lütfen ödeme miktarını giriniz!');
                                  }
                                }}
                                className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black text-sm rounded hover:from-yellow-600 hover:to-yellow-700 font-bold whitespace-nowrap"
                              >
                                Ödeme Al
                              </button>
                            </div>
                            <p className="text-xs text-gray-500">
                              Maksimum: ₺{customer.remainingBalance.toLocaleString('tr-TR')}
                            </p>
                          </div>
                        )}

                        {customer.remainingBalance === 0 && (
                          <div className="text-center py-2">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              ✓ Ödeme Tamamlandı
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeddingDressFinanceSystem;