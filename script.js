// Clase para gestionar las transacciones
class TransactionManager {
    constructor() {
        this.transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        this.balanceChart = null;
        this.categoryChart = null;
        
        this.init();
    }
    
    init() {
        this.setMinDate();
        this.loadTransactions();
        this.updateSummary();
        this.initCharts();
        this.setupEventListeners();
    }
    
    setMinDate() {
        const dateInput = document.getElementById('date');
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        dateInput.value = firstDay.toISOString().split('T')[0];
    }
    
    setupEventListeners() {
        const form = document.getElementById('transaction-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction();
        });
    }
    
    addTransaction() {
        const description = document.getElementById('description').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const type = document.getElementById('type').value;
        const category = document.getElementById('category').value;
        const date = document.getElementById('date').value;
        
        const transaction = {
            id: Date.now(),
            description,
            amount,
            type,
            category,
            date
        };
        
        this.transactions.push(transaction);
        this.saveTransactions();
        this.loadTransactions();
        this.updateSummary();
        this.updateCharts();
        
        document.getElementById('transaction-form').reset();
        this.setMinDate();
    }
    
    deleteTransaction(id) {
        this.transactions = this.transactions.filter(transaction => transaction.id !== id);
        this.saveTransactions();
        this.loadTransactions();
        this.updateSummary();
        this.updateCharts();
    }
    
    saveTransactions() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }
    
    loadTransactions() {
        const transactionsBody = document.getElementById('transactions-body');
        transactionsBody.innerHTML = '';
        
        // Ordenar transacciones por fecha (más recientes primero)
        const sortedTransactions = [...this.transactions].sort((a, b) => 
            new Date(b.date) - new Date(a.date)
        );
        
        sortedTransactions.forEach(transaction => {
            const row = document.createElement('tr');
            
            // Formatear fecha
            const dateObj = new Date(transaction.date);
            const formattedDate = `${dateObj.getDate()}/${dateObj.getMonth() + 1}/${dateObj.getFullYear()}`;
            
            // Traducir categoría
            const categories = {
                'alimentacion': 'Alimentación',
                'transporte': 'Transporte',
                'vivienda': 'Vivienda',
                'ocio': 'Ocio',
                'salud': 'Salud',
                'otros': 'Otros'
            };
            
            row.innerHTML = `
                <td>${formattedDate}</td>
                <td>${transaction.description}</td>
                <td>${categories[transaction.category]}</td>
                <td>${transaction.type === 'ingreso' ? 'Ingreso' : 'Gasto'}</td>
                <td class="${transaction.type}">${transaction.type === 'gasto' ? '-' : ''}$${transaction.amount.toFixed(2)}</td>
                <td>
                    <button class="btn-delete" data-id="${transaction.id}">Eliminar</button>
                </td>
            `;
            
            transactionsBody.appendChild(row);
        });
        
        // Agregar event listeners a los botones de eliminar
        document.querySelectorAll('.btn-delete').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = parseInt(e.target.getAttribute('data-id'));
                this.deleteTransaction(id);
            });
        });
    }
    
    updateSummary() {
        const totalIngresos = this.transactions
            .filter(t => t.type === 'ingreso')
            .reduce((sum, transaction) => sum + transaction.amount, 0);
        
        const totalGastos = this.transactions
            .filter(t => t.type === 'gasto')
            .reduce((sum, transaction) => sum + transaction.amount, 0);
        
        const balance = totalIngresos - totalGastos;
        
        document.getElementById('total-ingresos').textContent = `$${totalIngresos.toFixed(2)}`;
        document.getElementById('total-gastos').textContent = `$${totalGastos.toFixed(2)}`;
        document.getElementById('balance').textContent = `$${balance.toFixed(2)}`;
    }
    
    initCharts() {
        const balanceCtx = document.getElementById('balance-chart').getContext('2d');
        const categoryCtx = document.getElementById('category-chart').getContext('2d');
        
        this.balanceChart = new Chart(balanceCtx, {
            type: 'bar',
            data: {
                labels: ['Ingresos', 'Gastos', 'Balance'],
                datasets: [{
                    label: 'Resumen Financiero',
                    data: [0, 0, 0],
                    backgroundColor: [
                        'rgba(39, 174, 96, 0.7)',
                        'rgba(231, 76, 60, 0.7)',
                        'rgba(52, 152, 219, 0.7)'
                    ],
                    borderColor: [
                        'rgba(39, 174, 96, 1)',
                        'rgba(231, 76, 60, 1)',
                        'rgba(52, 152, 219, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
        
        this.categoryChart = new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: ['Alimentación', 'Transporte', 'Vivienda', 'Ocio', 'Salud', 'Otros'],
                datasets: [{
                    label: 'Gastos por Categoría',
                    data: [0, 0, 0, 0, 0, 0],
                    backgroundColor: [
                        'rgba(241, 196, 15, 0.7)',
                        'rgba(52, 152, 219, 0.7)',
                        'rgba(155, 89, 182, 0.7)',
                        'rgba(46, 204, 113, 0.7)',
                        'rgba(230, 126, 34, 0.7)',
                        'rgba(149, 165, 166, 0.7)'
                    ],
                    borderColor: [
                        'rgba(241, 196, 15, 1)',
                        'rgba(52, 152, 219, 1)',
                        'rgba(155, 89, 182, 1)',
                        'rgba(46, 204, 113, 1)',
                        'rgba(230, 126, 34, 1)',
                        'rgba(149, 165, 166, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
        
        this.updateCharts();
    }
    
    updateCharts() {
        // Actualizar gráfico de balance
        const totalIngresos = this.transactions
            .filter(t => t.type === 'ingreso')
            .reduce((sum, transaction) => sum + transaction.amount, 0);
        
        const totalGastos = this.transactions
            .filter(t => t.type === 'gasto')
            .reduce((sum, transaction) => sum + transaction.amount, 0);
        
        const balance = totalIngresos - totalGastos;
        
        this.balanceChart.data.datasets[0].data = [totalIngresos, totalGastos, balance];
        this.balanceChart.update();
        
        // Actualizar gráfico de categorías
        const categories = {
            'alimentacion': 0,
            'transporte': 0,
            'vivienda': 0,
            'ocio': 0,
            'salud': 0,
            'otros': 0
        };
        
        this.transactions
            .filter(t => t.type === 'gasto')
            .forEach(transaction => {
                categories[transaction.category] += transaction.amount;
            });
        
        this.categoryChart.data.datasets[0].data = [
            categories.alimentacion,
            categories.transporte,
            categories.vivienda,
            categories.ocio,
            categories.salud,
            categories.otros
        ];
        
        this.categoryChart.update();
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new TransactionManager();
});