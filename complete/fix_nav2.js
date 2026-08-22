const fs = require('fs');
let code = fs.readFileSync('f2/src/App.jsx', 'utf8');

const navStart = code.indexOf('<nav className="fixed top-6');
const navEnd = code.indexOf('</nav>') + '</nav>'.length;

const navCode = `
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-[1200px] px-4 flex justify-between items-center">
        
        {/* Left Side: Logo & Tabs */}
        <motion.div 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-6 bg-glass border border-border p-3 rounded-2xl backdrop-blur-3xl shadow-lg transition-colors duration-500"
        >
          <button 
            onClick={() => setActiveTab(isAuthenticated ? 'dashboard' : 'landing')} 
            className="flex items-center gap-2 pl-2 hover:opacity-80 transition-opacity"
          >
            <Compass className="w-5 h-5 text-text-primary transition-colors" />
            <span className="text-lg font-medium text-text-primary tracking-tight transition-colors">GlobeTrotter</span>
          </button>
          
          <div className="flex gap-2">
            {navLinks.map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="relative px-4 py-2 text-sm rounded-xl transition-colors group overflow-hidden"
              >
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="nav-pill"
                    className="absolute inset-0 bg-glass-hover rounded-xl shadow-sm"
                  />
                )}
                <span className={\`relative z-10 flex items-center gap-2 \${activeTab === tab.id ? 'text-text-primary font-bold' : 'text-text-muted hover:text-text-primary font-medium'}\`}>
                  <tab.icon className="w-4 h-4" />
                  <span className="hidden lg:inline">{tab.label}</span>
                </span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Right Side: Utils */}
        <motion.div 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-4 bg-glass border border-border p-3 rounded-2xl backdrop-blur-3xl shadow-lg transition-colors duration-500"
        >
          {isAuthenticated && (
            <button 
              onClick={handleLogout}
              className="text-xs font-bold text-text-muted hover:text-red-400 transition-colors"
            >
              Logout
            </button>
          )}
          
          <div className="relative">
            <select 
              value={currency.code}
              onChange={(e) => setCurrency(CURRENCIES.find(c => c.code === e.target.value))}
              className="bg-transparent text-text-primary text-sm font-medium focus:outline-none cursor-pointer appearance-none pl-3 pr-8 py-1 rounded-lg hover:bg-glass-hover transition-colors"
            >
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code} className="bg-bg-card">{c.code} ({c.symbol})</option>
              ))}
            </select>
          </div>

          <div className="w-px h-5 bg-border mx-1"></div>

          <div className="flex gap-1">
            <button 
              onClick={() => setTheme('light')}
              title="Light Mode"
              className={\`p-2 rounded-xl transition-colors \${theme === 'light' ? 'bg-glass-hover text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary hover:bg-glass-hover'}\`}
            >
              <Sun className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setTheme('night')}
              title="Night Mode"
              className={\`p-2 rounded-xl transition-colors \${theme === 'night' ? 'bg-glass-hover text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary hover:bg-glass-hover'}\`}
            >
              <Moon className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setTheme('dark')}
              title="Dark Mode"
              className={\`p-2 rounded-xl transition-colors \${theme === 'dark' ? 'bg-glass-hover text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary hover:bg-glass-hover'}\`}
            >
              <Monitor className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </nav>
`;

code = code.substring(0, navStart) + navCode + code.substring(navEnd);
fs.writeFileSync('f2/src/App.jsx', code);
console.log('Restored navbar perfectly');
