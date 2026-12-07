document.documentElement.classList.add("js");

const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector(".nav-menu");

const setOpen = (open) => {
    if (!toggle || !menu) return;
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
};

toggle?.addEventListener("click", () => setOpen(!menu.classList.contains("open")));
menu?.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false);
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
});

const links = document.querySelectorAll(".nav-link");
const sections = [...document.querySelectorAll("main section[id]")];

const markActive = () => {
    let current = "";
    for (const s of sections) {
        if (window.scrollY >= s.offsetTop - 120) current = s.id;
    }
    links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${current}`));
};

window.addEventListener("scroll", markActive, { passive: true });
markActive();

/* hero carousel: native scroll-snap, plus buttons, drag, progress and autoplay */
const track = document.querySelector(".hero-track");
const cards = track ? [...track.querySelectorAll(".hero-slide")] : [];
const bar = document.querySelector(".hero-progress-bar");
const prevBtn = document.querySelector(".hero-prev");
const nextBtn = document.querySelector(".hero-next");
const pauseBtn = document.querySelector(".hero-pause");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (track && cards.length > 1) {
    const maxScroll = () => track.scrollWidth - track.clientWidth;
    const current = () => {
        const x = track.scrollLeft;
        let best = 0;
        cards.forEach((c, i) => {
            if (Math.abs(c.offsetLeft - track.offsetLeft - x) < Math.abs(cards[best].offsetLeft - track.offsetLeft - x)) best = i;
        });
        return best;
    };
    const goTo = (i) => {
        const n = cards.length;
        const idx = (i + n) % n;
        track.scrollTo({ left: cards[idx].offsetLeft - track.offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
    };

    const updateBar = () => {
        if (!bar) return;
        const thumb = 100 / cards.length;
        const m = maxScroll();
        const p = m > 0 ? track.scrollLeft / m : 0;
        bar.style.width = thumb + "%";
        bar.style.left = p * (100 - thumb) + "%";
    };
    track.addEventListener("scroll", updateBar, { passive: true });
    window.addEventListener("resize", updateBar);
    updateBar();

    prevBtn?.addEventListener("click", () => { goTo(current() - 1); });
    nextBtn?.addEventListener("click", () => { goTo(current() + 1); });
    track.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); goTo(current() + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); goTo(current() - 1); }
    });

    // mouse drag (touch already scrolls natively)
    let startX = 0, startLeft = 0, down = false, moved = false;
    track.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
        paused = true; syncPause();
    });
    window.addEventListener("pointermove", (e) => {
        if (!down) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 4) { moved = true; track.classList.add("dragging"); }
        if (moved) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener("pointerup", () => {
        if (!down) return;
        down = false;
        if (moved) {
            track.classList.remove("dragging");
            goTo(current());
        }
    });
    track.addEventListener("click", (e) => {
        if (moved) { e.preventDefault(); moved = false; }
    }, true);

    // autoplay
    let paused = reduceMotion;
    function syncPause() {
        if (!pauseBtn) return;
        pauseBtn.setAttribute("aria-pressed", String(paused));
        pauseBtn.setAttribute("aria-label", paused ? "재생" : "일시정지");
        pauseBtn.textContent = paused ? "▶" : "❚❚";
    }
    pauseBtn?.addEventListener("click", () => { paused = !paused; syncPause(); });
    let hovering = false;
    const carousel = document.querySelector(".hero-carousel");
    carousel?.addEventListener("mouseenter", () => { hovering = true; });
    carousel?.addEventListener("mouseleave", () => { hovering = false; });
    carousel?.addEventListener("focusin", () => { hovering = true; });
    carousel?.addEventListener("focusout", () => { hovering = false; });
    syncPause();
    if (!reduceMotion) {
        setInterval(() => {
            if (!paused && !hovering && !down && !document.hidden) goTo(current() + 1);
        }, 4500);
    }
}

/* detail rows: smooth open/close, plus open/close all per project */
const rowAnims = new WeakMap();
const isOpenIntent = (row) => row.open && !row.classList.contains("closing");

function animateRow(row, open) {
    const body = row.querySelector(".row-body");
    if (!body || reduceMotion) {
        row.open = open;
        row.classList.remove("closing");
        return;
    }
    const wasOpen = row.open;
    const naturalPad = (body.dataset.pad ||= getComputedStyle(body).paddingBottom);
    const fromH = wasOpen ? body.getBoundingClientRect().height : 0;
    const fromO = wasOpen ? parseFloat(getComputedStyle(body).opacity) : 0;
    const fromPad = wasOpen ? getComputedStyle(body).paddingBottom : "0px";
    rowAnims.get(row)?.cancel();

    body.style.overflow = "hidden";
    let toH = 0;
    if (open) {
        row.open = true;
        row.classList.remove("closing");
        toH = body.scrollHeight;
    } else {
        row.classList.add("closing");
    }

    const anim = body.animate(
        [
            { height: fromH + "px", opacity: fromO, paddingBottom: fromPad },
            { height: toH + "px", opacity: open ? 1 : 0, paddingBottom: open ? naturalPad : "0px" },
        ],
        { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" }
    );
    rowAnims.set(row, anim);
    anim.onfinish = () => {
        if (rowAnims.get(row) !== anim) return; // a newer animation took over
        body.style.overflow = "";
        row.classList.remove("closing");
        if (!open) row.open = false;
        rowAnims.delete(row);
        anim.cancel(); // release the held end state now that the real state matches it
    };
}

document.querySelectorAll(".project").forEach((project) => {
    const toggle = project.querySelector(".rows-toggle");
    const rows = [...project.querySelectorAll("details.row")];
    if (!rows.length) return;
    const sync = () => {
        if (toggle) toggle.textContent = rows.every(isOpenIntent) ? "모두 접기" : "모두 펼치기";
    };
    rows.forEach((row) => {
        row.querySelector("summary")?.addEventListener("click", (e) => {
            e.preventDefault();
            animateRow(row, !isOpenIntent(row));
            sync();
        });
    });
    toggle?.addEventListener("click", () => {
        const openAll = !rows.every(isOpenIntent);
        rows.forEach((row) => animateRow(row, openAll));
        sync();
    });
    sync();
});
