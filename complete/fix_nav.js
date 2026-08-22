const fs = require('fs');
let code = fs.readFileSync('f2/src/App.jsx', 'utf8');

const navStart = code.indexOf('<AmbientBackground />') + '<AmbientBackground />'.length;
const navEnd = code.indexOf('<main');

const navCode = `
      <nav className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 sm:px-6 pointer-events-none">
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[1200px] flex items-center justify-between px-3 sm:px-6 py-3 sm:py-4 bg-glass border border-border rounded-3xl shadow-xl shadow-black/5 pointer-events-auto"
        >
          <button 
            onClick={() => setActiveTab(isAuthenticated ? 'dashboard' : 'landing')} 
            className="flex items-center gap-2 pl-2 hover:opacity-80 transition-opacity"
          >
            <Compass className="w-5 h-5 text-text-primary transition-colors" />
            <span className="hidden md:inline text-lg font-medium text-text-primary tracking-tight transition-colors">GlobeTrotter</span>
          </button>
          
          <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
            {navLinks.map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="relative px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm rounded-xl transition-colors group overflow-hidden"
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

          <div className="flex items-center gap-2 sm:gap-4">
            {isAuthenticated && (
              <button 
                onClick={handleLogout}
                className="text-xs font-bold text-text-muted hover:text-red-400 transition-colors hidden sm:block"
              >
                Logout
              </button>
            )}
            
            <div className="relative hidden sm:block">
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

            <div className="w-px h-5 bg-border mx-1 hidden sm:block"></div>

            <div className="flex gap-1">
              <button 
                onClick={() => setTheme('light')}
                className={\`p-1.5 sm:p-2 rounded-xl transition-colors \${theme === 'light' ? 'bg-glass-hover text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary hover:bg-glass-hover'}\`}
              >
                <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button 
                onClick={() => setTheme('night')}
                className={\`p-1.5 sm:p-2 rounded-xl transition-colors \${theme === 'night' ? 'bg-glass-hover text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary hover:bg-glass-hover'}\`}
              >
                <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button 
                onClick={() => setTheme('dark')}
                className={\`hidden md:block p-1.5 sm:p-2 rounded-xl transition-colors \${theme === 'dark' ? 'bg-glass-hover text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary hover:bg-glass-hover'}\`}
              >
                <Monitor className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      </nav>
`;

code = code.substring(0, navStart) + '\n' + navCode + '\n      ' + code.substring(navEnd);
fs.writeFileSync('f2/src/App.jsx', code);
console.log('Restored navbar properly');
