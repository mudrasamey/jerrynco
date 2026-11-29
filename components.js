/**
 * Jerry & Co. - Shared Components Loader (Header & Footer)
 * - Fetches header.html and footer.html dynamically
 * - Includes fallback templates for seamless local file:// protocol preview
 * - Handles active navigation item highlighting across all pages (supports clean URLs and .html)
 * - Manages mobile menu toggle functionality
 * - Seamless local file:// protocol link resolution for clean URLs
 * - Automatically renders Lucide icons
 */

(function () {
    // Delegated click handler for mobile menu toggle
    document.addEventListener('click', function (e) {
        const toggleBtn = e.target.closest('#menu-toggle');
        if (toggleBtn) {
            const mobileMenu = document.getElementById('mobile-menu');
            if (mobileMenu) {
                mobileMenu.classList.toggle('hidden');
            }
        }
    });

    // Global toggle function used by inline onclick="toggleMobileMenu()" in mobile nav links
    window.toggleMobileMenu = function () {
        const mobileMenu = document.getElementById('mobile-menu');
        if (mobileMenu) {
            mobileMenu.classList.add('hidden');
        }
    };

    // Auto-detect active page and highlight navigation link (supporting clean URLs & .html)
    function highlightActiveNavigation() {
        const path = window.location.pathname;
        let page = path.split('/').pop() || 'index';
        if (page === '' || page === '/') page = 'index';
        const cleanPage = page.replace(/\.html$/, '');

        const navLinks = document.querySelectorAll('#navbar nav a, #mobile-menu a');
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (!href) return;

            // Strip query params, hashes, leading "./" or "/"
            const cleanHref = href.replace(/^\.?\//, '').split('#')[0].split('?')[0].replace(/\.html$/, '');

            if (cleanHref && cleanHref === cleanPage && cleanPage !== 'index') {
                link.classList.remove('text-earthDark/80', 'hover:text-goldAccent');
                link.classList.add('text-goldAccent');
            }
        });
    }

    // Local file:// protocol click helper to ensure clean links navigate cleanly offline
    if (window.location.protocol === 'file:') {
        document.addEventListener('click', function (e) {
            const link = e.target.closest('a');
            if (!link) return;
            const href = link.getAttribute('href');
            if (!href) return;
            if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#') || href.startsWith('javascript:')) return;

            const parts = href.split('#');
            const pathPart = parts[0].split('?')[0].replace(/^\.?\//, '');
            const hashPart = parts[1] ? '#' + parts[1] : '';

            const validPages = ['contact', 'our-stays', 'gallery', 'guest-reviews', 'index', ''];
            if (validPages.includes(pathPart)) {
                e.preventDefault();
                const targetFile = (pathPart === '' || pathPart === 'index') ? 'index.html' : pathPart + '.html';
                window.location.href = targetFile + hashPart;
            }
        });
    }

    // Initialize or refresh Lucide icons
    function refreshIcons() {
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
        }
    }

    // Component loader with local fallback support
    async function loadComponent(placeholderId, filePath, fallbackHtml) {
        const placeholder = document.getElementById(placeholderId);
        if (!placeholder) return;

        try {
            const response = await fetch(filePath);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status} fetching ${filePath}`);
            }
            const html = await response.text();
            placeholder.outerHTML = html;
        } catch (error) {
            // Fetch failed (likely due to file:// CORS security or offline), use fallback template
            if (fallbackHtml) {
                placeholder.outerHTML = fallbackHtml;
            } else {
                console.warn(`Could not load ${filePath}:`, error);
            }
        }
    }

    // Fallback templates to ensure 100% functionality when opened directly via file://
    const fallbackHeader = `
<header id="navbar"
    class="fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-warmStone/90 backdrop-blur-md border-b border-earthDark/10">
    <div class="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
        <a href="/" aria-label="Jerry &amp; Co. Your Considered Stays Home" class="flex items-center gap-3.5 group">
            <div
                class="w-12 h-12 rounded-full bg-[#F3ECE3] border border-[#A5844C]/45 shadow-sm flex items-center justify-center shrink-0 group-hover:border-[#A5844C] transition-colors">
                <svg viewBox="0 0 120 120" class="w-9 h-9" role="img" aria-label="JC Monogram">
                    <g fill="#A5844C">
                        <path
                            d="M53 20h18v2.4h-5.2v52.5c0 12.1-7.4 19.6-18.3 19.6-8.1 0-13.7-4.1-13.7-10 0-3.9 2.5-6.4 5.9-6.4 3.2 0 5.2 2.1 5.2 4.9 0 1.8-1 3.4-2.4 4.1 1.4 1.5 3.7 2.3 6.3 2.3 7.3 0 11.4-5.5 11.4-15.8V22.4H53V20z">
                        </path>
                        <path
                            d="M92.5 42.5l2.3 14.6h-2.5c-2.6-8-8.5-12.6-16.7-12.6-12.1 0-20 9.2-20 22.8 0 14 8.2 23.1 20.5 23.1 8.5 0 14.6-4.4 17.4-12l2.4 1.2c-3.4 9.1-11.1 14.4-21.3 14.4-15.4 0-25.8-10.9-25.8-26.6 0-15.6 10.5-26.5 25.7-26.5 6.8 0 12.4 2.1 15.6 5.8z">
                        </path>
                    </g>
                </svg>
            </div>
            <div class="flex flex-col">
                <span
                    class="font-serif text-lg sm:text-xl tracking-[0.18em] font-normal text-[#1A1816] leading-tight">JERRY
                    &amp; CO.</span>
                <span class="text-[9px] uppercase tracking-[0.28em] text-[#A5844C] font-semibold mt-0.5">Your Considered Stays

                    </span>
            </div>
        </a>

        <nav
            class="hidden md:flex items-center space-x-8 text-xs font-semibold tracking-widest uppercase text-earthDark/80">
            <a href="our-stays" class="hover:text-goldAccent transition-colors">Stays</a>
            <a href="gallery" class="hover:text-goldAccent transition-colors">Gallery</a>
            <a href="guest-reviews" class="hover:text-goldAccent transition-colors">Reviews</a>
            <a href="contact" class="hover:text-goldAccent transition-colors">Contact</a>
            <a href="https://www.instagram.com/jerry_nco/" target="_blank" rel="noopener noreferrer"
                class="hover:text-goldAccent transition-colors flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
                </svg>
                <span>@jerry_nco</span>
            </a>
        </nav>

        <div class="hidden md:flex items-center space-x-3">
            <a href="https://wa.me/917972681428" target="_blank" rel="noopener noreferrer"
                class="px-5 py-2.5 rounded-full border border-earthDark/20 text-earthDark text-xs font-semibold uppercase tracking-widest hover:border-goldAccent hover:text-goldAccent transition-all flex items-center gap-2">
                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                <span>Book via WhatsApp</span>
            </a>
            <a href="https://www.airbnb.co.in/rooms/1594261792385348332" target="_blank" rel="noopener noreferrer"
                class="px-5 py-2.5 bg-earthDark text-warmStone rounded-full text-xs font-semibold uppercase tracking-widest hover:bg-goldAccent transition-all shadow-md">
                Book on Airbnb
            </a>
        </div>

        <button id="menu-toggle" class="md:hidden p-2 text-earthDark focus:outline-none" aria-label="Toggle navigation">
            <i data-lucide="menu" class="w-6 h-6"></i>
        </button>
    </div>

    <div id="mobile-menu"
        class="hidden md:hidden bg-warmStone border-b border-earthDark/10 px-6 py-6 space-y-4 shadow-xl">
        <a href="/#experience"
            onclick="toggleMobileMenu()"
            class="block text-sm font-semibold tracking-wider hover:text-goldAccent uppercase">Experience</a>
        <a href="our-stays"
            onclick="toggleMobileMenu()"
            class="block text-sm font-semibold tracking-wider hover:text-goldAccent uppercase">Stays</a>
        <a href="gallery"
            onclick="toggleMobileMenu()"
            class="block text-sm font-semibold tracking-wider hover:text-goldAccent uppercase">Gallery</a>
        <a href="guest-reviews"
            onclick="toggleMobileMenu()"
            class="block text-sm font-semibold tracking-wider hover:text-goldAccent uppercase">Reviews</a>
        <a href="contact"
            onclick="toggleMobileMenu()"
            class="block text-sm font-semibold tracking-wider hover:text-goldAccent uppercase">Contact</a>
        <a href="https://www.instagram.com/jerry_nco/" target="_blank" rel="noopener noreferrer"
            class="block text-sm font-semibold tracking-wider hover:text-goldAccent uppercase">Instagram
            @jerry_nco</a>
        <div class="pt-4 flex flex-col gap-3 border-t border-earthDark/10">
            <a href="https://wa.me/917972681428" target="_blank" rel="noopener noreferrer"
                class="w-full py-3 border border-earthDark text-earthDark text-center rounded-full text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2">
                <i data-lucide="message-circle" class="w-4 h-4"></i>
                <span>Book via WhatsApp</span>
            </a>
            <a href="https://www.airbnb.co.in/rooms/1594261792385348332" target="_blank" rel="noopener noreferrer"
                class="w-full py-3 bg-earthDark text-warmStone text-center rounded-full text-xs font-semibold uppercase tracking-widest hover:bg-goldAccent">
                Book on Airbnb
            </a>
        </div>
    </div>
</header>`;

    const fallbackFooter = `
<footer class="bg-warmStone border-t border-earthDark/10 pt-16 pb-12 px-6">
    <div class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
        <div class="md:col-span-2 space-y-4">
            <a href="/" aria-label="Jerry &amp; Co. Your Considered Stays" class="inline-flex items-center gap-3.5">
                <div
                    class="w-11 h-11 rounded-full bg-[#F3ECE3] border border-[#A5844C]/45 shadow-sm flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 120 120" class="w-8 h-8" role="img" aria-label="JC Monogram">
                        <g fill="#A5844C">
                            <path
                                d="M53 20h18v2.4h-5.2v52.5c0 12.1-7.4 19.6-18.3 19.6-8.1 0-13.7-4.1-13.7-10 0-3.9 2.5-6.4 5.9-6.4 3.2 0 5.2 2.1 5.2 4.9 0 1.8-1 3.4-2.4 4.1 1.4 1.5 3.7 2.3 6.3 2.3 7.3 0 11.4-5.5 11.4-15.8V22.4H53V20z">
                            </path>
                            <path
                                d="M92.5 42.5l2.3 14.6h-2.5c-2.6-8-8.5-12.6-16.7-12.6-12.1 0-20 9.2-20 22.8 0 14 8.2 23.1 20.5 23.1 8.5 0 14.6-4.4 17.4-12l2.4 1.2c-3.4 9.1-11.1 14.4-21.3 14.4-15.4 0-25.8-10.9-25.8-26.6 0-15.6 10.5-26.5 25.7-26.5 6.8 0 12.4 2.1 15.6 5.8z">
                            </path>
                        </g>
                    </svg>
                </div>
                <div class="flex flex-col">
                    <span class="font-serif text-lg tracking-[0.18em] text-[#1A1816] leading-tight">JERRY &amp; CO.</span>
                    <span class="text-[9px] uppercase tracking-[0.28em] text-[#A5844C] font-semibold mt-0.5">Your Considered Stays</span>
                </div>
            </a>
            <p class="text-earthDark/70 text-sm max-w-sm leading-relaxed">
                Curated boutique Airbnb stays in Pune designed with artisanal warmth, high-end amenities, and
                thoughtful hospitality.
            </p>
            <div class="flex items-center space-x-3 pt-2">
                <a href="https://www.instagram.com/jerry_nco/" target="_blank" rel="noopener noreferrer"
                    class="p-2.5 rounded-full bg-sandSoft hover:bg-goldAccent hover:text-warmStone transition-all text-earthDark flex items-center justify-center"
                    aria-label="Instagram">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4">
                        <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
                    </svg>
                </a>
                <a href="https://www.facebook.com/people/JerryCo/61594086131037/" target="_blank" rel="noopener noreferrer"
                    class="p-2.5 rounded-full bg-sandSoft hover:bg-goldAccent hover:text-warmStone transition-all text-earthDark flex items-center justify-center"
                    aria-label="Facebook">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4">
                        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                    </svg>
                </a>
                <a href="https://www.airbnb.co.in/users/profile/1470699617682745352?previous_page_name=PdpHomeMarketplace" target="_blank" rel="noopener noreferrer"
                    class="p-2.5 rounded-full bg-sandSoft hover:bg-goldAccent hover:text-warmStone transition-all text-earthDark"
                    aria-label="Airbnb Profile">
                    <i data-lucide="home" class="w-4 h-4"></i>
                </a>
                <a href="https://wa.me/917972681428" target="_blank" rel="noopener noreferrer"
                    class="p-2.5 rounded-full bg-sandSoft hover:bg-goldAccent hover:text-warmStone transition-all text-earthDark"
                    aria-label="WhatsApp">
                    <i data-lucide="message-circle" class="w-4 h-4"></i>
                </a>
                <a href="mailto:jerrycoboutique@gmail.com"
                    class="p-2.5 rounded-full bg-sandSoft hover:bg-goldAccent hover:text-warmStone transition-all text-earthDark"
                    aria-label="Email">
                    <i data-lucide="mail" class="w-4 h-4"></i>
                </a>
            </div>
        </div>

        <div>
            <h4 class="font-serif text-lg font-bold mb-4">Quick Navigation</h4>
            <ul class="space-y-2.5 text-sm text-earthDark/70">
                <li><a href="/#experience" class="hover:text-goldAccent transition-colors">Experience</a></li>
                <li><a href="our-stays" class="hover:text-goldAccent transition-colors">Our Stays</a></li>
                <li><a href="gallery" class="hover:text-goldAccent transition-colors">Gallery</a></li>
                <li><a href="guest-reviews" class="hover:text-goldAccent transition-colors">Reviews</a></li>
                <li><a href="contact" class="hover:text-goldAccent transition-colors">Contact</a></li>
            </ul>
        </div>

        <div>
            <h4 class="font-serif text-lg font-bold mb-4">Pune Locales &amp; Inquiries</h4>
            <p class="text-sm text-earthDark/70 mb-1">Near Near Viman nagar Airport, WTC, EON IT PARK, ZENSAR TECHNOLOGIES, BNY</p>
            <p class="text-xs text-earthDark/50 mb-3">Maharashtra, India</p>
            <a href="mailto:jerrycoboutique@gmail.com" class="text-xs font-semibold text-earthDark hover:text-goldAccent transition-colors flex items-center gap-1.5 break-all">
                <i data-lucide="mail" class="w-3.5 h-3.5 text-goldAccent shrink-0"></i>
                <span>jerrycoboutique@gmail.com</span>
            </a>
        </div>
    </div>

    <div
        class="max-w-7xl mx-auto pt-8 border-t border-earthDark/10 flex flex-col sm:flex-row items-center justify-between text-xs text-earthDark/60">
        <p>© 2026 Jerry &amp; Co. Your Considered Stays Pune. All rights reserved.</p>
        <p class="mt-4 sm:mt-0 flex items-center gap-1">
            <span>Curated Living</span>
            <span class="w-1 h-1 rounded-full bg-goldAccent"></span>
            <a href="https://www.instagram.com/jerry_nco/" target="_blank" rel="noopener noreferrer"
                class="hover:text-goldAccent underline">@jerry_nco</a>
        </p>
    </div>
</footer>`;

    async function init() {
        await Promise.all([
            loadComponent('header-placeholder', 'header.html', fallbackHeader),
            loadComponent('footer-placeholder', 'footer.html', fallbackFooter)
        ]);

        highlightActiveNavigation();
        refreshIcons();

        document.dispatchEvent(new CustomEvent('componentsLoaded'));
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
