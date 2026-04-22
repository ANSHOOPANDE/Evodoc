/**
 * Evodoc Shared Utilities
 */

const utils = {
    /**
     * Format date to a readable string
     * @param {Date|string} date 
     */
    formatDate: (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    },

    /**
     * Mock function to load components (simulating a framework behavior in vanilla JS)
     * @param {string} elementId 
     * @param {string} componentPath 
     */
    loadComponent: async (elementId, componentPath) => {
        const el = document.getElementById(elementId);
        if (!el) return;
        
        try {
            const response = await fetch(componentPath);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const html = await response.text();
            el.innerHTML = html;
        } catch (error) {
            console.error(`Error loading component: ${componentPath}`, error);
            el.innerHTML = `<p class="error">Error loading ${componentPath}</p>`;
        }
    },

    /**
     * Auto-load standard layout components
     * @param {string} relativeBasePath - path from current page to components dir
     */
    initLayout: async (relativeBasePath = '') => {
        await utils.loadComponent('sidebar-placeholder', `${relativeBasePath}shared/components/sidebar.html`);
        await utils.loadComponent('navbar-placeholder', `${relativeBasePath}shared/components/navbar.html`);
        await utils.loadComponent('footer-placeholder', `${relativeBasePath}shared/components/footer.html`);
    },

    /**
     * Show a notification toast
     * @param {string} message 
     * @param {string} type - 'success', 'error', 'info'
     */
    notify: (message, type = 'info') => {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 100);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
};

window.EvodocUtils = utils;
