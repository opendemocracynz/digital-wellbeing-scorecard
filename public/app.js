import quizData from './quiz_data.js';
import uiText from './ui_text.js';
import { getAdOpening, getCampaignCta, getCampaignHeadline, track } from './analytics.js';

const archetypeDetails = uiText.archetypes;

const quizState = {
    currentQuestionIndex: 0,
    answers: new Array(quizData.length).fill(0), // Initialize with 0s to maintain data alignment
    researchId: null,
    completed: false,
};

let autoAdvanceTimer = null;
// True once the visitor presses Begin/Resume. quiz_abandoned only counts people who started.
let quizStarted = false;
const questionText = document.getElementById('question-text');
const questionCategory = document.getElementById('question-category');
const optionsContainer = document.getElementById('options-container');
const nextBtn = document.getElementById('next-btn');
const prevBtn = document.getElementById('prev-btn');
const quizContainer = document.getElementById('quiz-container');
const resultContainer = document.getElementById('result-container');
const archetypeLevel = document.getElementById('archetype-level');
const subscribeForm = document.getElementById('subscribe-form');
const emailInput = document.getElementById('email-input');
const subscribeMessage = document.getElementById('subscribe-message');

// UI CONSTANTS
const categoryIcons = {
    "Agency": "⚡",
    "Environment": "🏠",
    "Psychology": "🧠",
    "Systems": "⚙️",
    "Focus": "🎯",
    "Social": "👥",
    "Creation": "🎨",
    "Impact": "🌍"
};

// ARCHETYPE DATA (Content & Assets)
// -------------------------------------------------------------------------
// EDIT THIS SECTION to change Archetype Names, Descriptions, Images, and CTAs
// -------------------------------------------------------------------------

// STORAGE
const QUIZ_STORAGE_KEY = 'digitalWellbeingQuizState';
const LEAD_EMAIL_STORAGE_KEY = 'digitalWellbeingLeadEmail';

// RETAKE LINKS
// Follow-up emails link to /?r=<token>. The server resolves the token to the lead, so the quiz
// can start in "retake" mode: show their last score, skip the email step, and record the new
// score against the same lead, so it builds on their history instead of looking like a cold start.
const RETAKE_STORAGE_KEY = 'digitalWellbeingRetake';
let retakeContext = null;

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

async function loadRetakeContext() {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('r');

    if (!token) {
        // Same tab, page reloaded mid-retake: keep going in retake mode.
        try { retakeContext = JSON.parse(sessionStorage.getItem(RETAKE_STORAGE_KEY)); } catch (error) { retakeContext = null; }
        return;
    }

    // Take the token out of the address bar straight away (browser history, screenshots, referrers).
    params.delete('r');
    const query = params.toString();
    history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);

    try {
        const response = await fetch(`/.netlify/functions/retake-info?t=${encodeURIComponent(token)}`);
        if (!response.ok) return; // invalid or old link: behave like a normal visit

        const info = await response.json();
        retakeContext = {
            email: info.email,
            firstName: info.firstName,
            previousScore: info.previousScore,
            previousLevel: info.previousLevel,
        };

        try {
            sessionStorage.setItem(RETAKE_STORAGE_KEY, JSON.stringify(retakeContext));
            // payment.html pre-fills checkout from this, and it must match the lead's row.
            localStorage.setItem(LEAD_EMAIL_STORAGE_KEY, info.email);
            // A retake starts fresh, not from half-finished answers on this browser.
            localStorage.removeItem(QUIZ_STORAGE_KEY);
        } catch (error) { /* storage blocked: the retake still works for this page load */ }

        track('retake_link_opened');
    } catch (error) {
        console.error('Could not load retake link:', error);
    }
}

function retakeBannerHtml() {
    if (!retakeContext) return '';

    const name = retakeContext.firstName ? `, ${escapeHtml(retakeContext.firstName)}` : '';
    const previous = archetypeDetails[retakeContext.previousLevel];
    const summary = previous && retakeContext.previousScore != null
        ? uiText.splash.retake_summary
            .replace('{{score}}', Number(retakeContext.previousScore))
            .replace('{{archetype}}', previous.name)
        : uiText.splash.retake_generic;

    return `
        <div class="mb-6 bg-blue-900/40 border border-blue-500/40 rounded-lg p-4 text-left">
            <p class="text-white font-semibold mb-1">${uiText.splash.retake_welcome.replace('{{name}}', name)}</p>
            <p class="text-slate-300 text-sm">${summary}</p>
        </div>
    `;
}

// After a retake from an email link we already know who it is, so save the new score
// straight away instead of asking for their email again.
function maybeAutoSaveRetake() {
    if (!retakeContext || !retakeContext.email) return;
    document.getElementById('primary-cta').classList.add('hidden');
    renderResultMenu();
    submitSignup(retakeContext.email, { auto: true });
}

// The signup box (which holds #subscribe-message) is hidden as soon as signup succeeds, so
// the "you improved by N points" message is shown in a banner at the top of the next section.
function showProgressMessage(text) {
    let banner = document.getElementById('progress-banner');
    if (!banner) {
        banner = document.createElement('div');
        banner.id = 'progress-banner';
        banner.className = 'mb-5 rounded-lg border border-green-500/40 bg-green-900/20 p-4 text-sm text-green-200 text-left';
        const card = document.getElementById('result-card');
        card.parentNode.insertBefore(banner, card.nextSibling);
    }
    banner.textContent = text;
}

function saveState() {
    localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(quizState));
}

function loadState() {
    const savedState = localStorage.getItem(QUIZ_STORAGE_KEY);
    if (savedState) {
        Object.assign(quizState, JSON.parse(savedState));
        return true;
    }
    return false;
}

function clearStateAndReload() {
    localStorage.removeItem(QUIZ_STORAGE_KEY);
    window.location.reload();
}


function populateText() {
    document.title = "Digital Wellbeing Scorecard"; // Assuming this is static from settings
    questionText.textContent = uiText.quiz.question_placeholder;
    questionCategory.textContent = uiText.quiz.category_placeholder;
    prevBtn.textContent = uiText.quiz.previous_button;
    nextBtn.textContent = uiText.quiz.next_button;

    resultContainer.querySelector('h2').textContent = uiText.results.title;
    const primaryCta = document.getElementById('primary-cta');
    primaryCta.querySelector('p:first-of-type').innerHTML = uiText.results.subscribe_cta_main;
    primaryCta.querySelector('p:first-of-type').className = "text-xs text-slate-500 uppercase tracking-widest mb-2";
    primaryCta.querySelector('p:nth-of-type(2)').innerHTML = getCampaignCta(
        uiText.results.subscribe_cta_details,
        uiText.results.campaign_cta_details
    );
    emailInput.placeholder = uiText.results.email_placeholder;
    subscribeForm.querySelector('button').textContent = uiText.results.subscribe_button;
    primaryCta.querySelector('p:last-of-type').innerHTML = `<i>${uiText.results.unsubscribe_info}</i>`;
}

// INITIALIZATION & THEME
async function initApp() {
    await loadRetakeContext();
    loadState();
    populateText();
    // Apply Dark Mode / Gamified Theme to Body
    document.body.classList.add('bg-slate-900', 'text-slate-100', 'font-sans', 'antialiased');
    
    // Style Containers
    const containerClasses = ['bg-slate-800', 'p-4', 'sm:p-8', 'rounded-xl', 'shadow-2xl', 'border', 'border-slate-700', 'max-w-2xl', 'w-full', 'mx-auto', 'mt-2', 'sm:mt-10'];
    quizContainer.classList.add(...containerClasses);
    resultContainer.classList.add(...containerClasses);

    // Create and Show Splash Screen
    createSplashScreen();
}

function createSplashScreen() {
    const hasSavedData = localStorage.getItem(QUIZ_STORAGE_KEY) !== null;
    // A finished quiz that was never signed up for is still saved. Older saves have no
    // "completed" flag, but only a finished quiz has a research id.
    const hasResult = hasSavedData && Boolean(quizState.completed || quizState.researchId)
        && quizState.answers.some((score) => score !== 0);

    const { headline, subtitle } = getAdOpening(uiText.splash.ad_openings) || {
        headline: getCampaignHeadline(uiText.splash.headline, uiText.splash.campaign_headlines),
        subtitle: uiText.splash.subtitle,
    };
    const startLabel = hasResult ? uiText.splash.see_result_button
        : hasSavedData ? uiText.splash.resume_button
            : retakeContext ? uiText.splash.retake_button : uiText.splash.assessment_button;

    const splash = document.createElement('div');
    splash.id = 'splash-screen';
    // Scrolls if it has to (small screens, long retake banner) instead of clipping the top.
    splash.className = 'fixed inset-0 bg-slate-900 flex flex-col items-center overflow-y-auto z-50';
    splash.innerHTML = `
        <div class="max-w-md w-full text-center p-6 my-auto">
            <p class="text-xs font-bold uppercase tracking-widest text-blue-400 mb-3">${uiText.splash.brand}</p>
            <div class="mb-4 flex justify-center">
                <img src="/images/dws-welcome.png" class="welcome-image object-contain" alt="">
            </div>
            <h1 id="splash-headline" class="${headline.length > 50 ? 'text-2xl' : 'text-3xl'} font-bold mb-3 text-white tracking-tight">${headline}</h1>
            <p id="splash-subtitle" class="text-slate-300 mb-6 text-lg">${subtitle}</p>
            ${retakeBannerHtml()}

            <div id="splash-screen-actions" class="w-full">
                <button id="start-btn" class="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-8 rounded-lg transition-colors shadow-lg shadow-blue-900/50 uppercase tracking-widest">
                    ${startLabel}
                </button>
            </div>

            <div class="grid grid-cols-2 gap-3 mt-6 text-left text-sm bg-slate-800 p-4 rounded-lg border border-slate-700">
                <div class="flex items-center text-slate-300"><span class="mr-2">🧠</span> Psychology</div>
                <div class="flex items-center text-slate-300"><span class="mr-2">🏠</span> Environment</div>
                <div class="flex items-center text-slate-300"><span class="mr-2">⚡</span> Agency</div>
                <div class="flex items-center text-slate-300"><span class="mr-2">⚙️</span> Systems</div>
            </div>
        </div>
    `;
    document.body.appendChild(splash);

    // Hide main containers initially
    quizContainer.classList.add('hidden');
    resultContainer.classList.add('hidden');

    const leaveSplash = (next) => {
        splash.classList.add('opacity-0', 'transition-opacity', 'duration-500');
        setTimeout(() => {
            splash.remove();
            next();
        }, 500);
    };
    const startQuiz = (resumed) => {
        quizStarted = true;
        track('quiz_started', { resumed, retake: Boolean(retakeContext) });
        leaveSplash(() => {
            quizContainer.classList.remove('hidden');
            renderQuestion();
        });
    };

    document.getElementById('start-btn').addEventListener('click', () => {
        if (!hasResult) {
            startQuiz(hasSavedData);
            return;
        }
        leaveSplash(() => {
            const total = quizState.answers.reduce((acc, score) => acc + score, 0);
            displayResults(getArchetype(total), total, { saved: true });
        });
    });

    if (hasSavedData) {
        const clearBtn = document.createElement('button');
        clearBtn.id = 'clear-progress-btn';
        clearBtn.textContent = hasResult ? uiText.splash.retake_again_button : uiText.splash.clear_progress_button;
        clearBtn.className = 'w-full mt-3 text-slate-400 hover:text-white text-sm py-2 px-4 rounded-lg transition-colors';
        clearBtn.onclick = hasResult
            ? () => {
                localStorage.removeItem(QUIZ_STORAGE_KEY);
                Object.assign(quizState, { currentQuestionIndex: 0, answers: new Array(quizData.length).fill(0), researchId: null, completed: false });
                startQuiz(false);
            }
            : clearStateAndReload;
        document.getElementById('splash-screen-actions').appendChild(clearBtn);
    }
}

function renderQuestion() {
    const question = quizData[quizState.currentQuestionIndex];
    track('question_viewed', {
        question_number: question.id,
        question_category: question.category,
    }, { once: true });
    const icon = categoryIcons[question.category] || '❓';
    
    // Update Progress Bar (Inject if missing)
    updateProgressBar();

    questionText.textContent = `${question.id}. ${question.question}`;
    // Bottom-aligned in its reserved height, so short questions still sit right above the answers.
    questionText.className = 'text-xl sm:text-2xl font-bold mb-4 text-white flex items-end';
    
    questionCategory.innerHTML = `<span class="text-2xl mr-2">${icon}</span> ${question.category} Scan`;
    questionCategory.className = 'text-blue-400 text-sm font-bold uppercase tracking-wider mb-2 flex items-center';
    
    optionsContainer.innerHTML = '';

    question.options.forEach((option, optionIndex) => {
        const button = document.createElement('button');
        // No bottom margin here: the container's space-y-3 already spaces the buttons, and its
        // rule cancels a button's own margin on every button except the first, which made the
        // gap after the first answer look bigger than the rest.
        button.className = 'w-full text-left p-3 sm:p-4 border rounded-lg transition-all duration-200 group flex items-start gap-3';
        button.classList.add('bg-slate-700', 'border-slate-600', 'text-slate-200', 'hover:bg-slate-600', 'hover:border-blue-400');

        const letter = document.createElement('span');
        letter.className = 'flex-shrink-0 w-7 h-7 rounded-full border border-slate-500 text-xs font-bold flex items-center justify-center text-slate-300';
        letter.textContent = String.fromCharCode(65 + optionIndex);

        const label = document.createElement('span');
        label.className = 'flex-1';
        label.textContent = option.text;

        button.append(letter, label);
        button.onclick = () => selectAnswer(option.score);
        if (quizState.answers[quizState.currentQuestionIndex] === option.score) {
            button.classList.remove('bg-slate-700', 'border-slate-600');
            button.classList.add('bg-blue-900', 'border-blue-500', 'text-white', 'ring-1', 'ring-blue-500');
            letter.classList.remove('border-slate-500', 'text-slate-300');
            letter.classList.add('bg-blue-500', 'border-blue-300', 'text-white');
        }
        optionsContainer.appendChild(button);
    });

    reserveQuestionHeight();

    prevBtn.disabled = quizState.currentQuestionIndex === 0;
    
    // Style Navigation Buttons
    prevBtn.className = `px-6 py-2 rounded-lg font-medium ${prevBtn.disabled ? 'text-slate-600 cursor-not-allowed' : 'text-slate-400 hover:text-white'}`;
    
    // Button Text Logic: "Skip" if unanswered, "Next" (or Finish) if answered
    const isLast = quizState.currentQuestionIndex === quizData.length - 1;
    const hasAnswer = quizState.answers[quizState.currentQuestionIndex] !== 0;
    
    nextBtn.textContent = isLast ? uiText.quiz.finish_button : (hasAnswer ? uiText.quiz.next_button : uiText.quiz.skip_button);
    // Reset click handler to default (clears any countdown overrides)
    nextBtn.onclick = nextQuestion;
    // Skip is deliberately quiet: the answers are the main action.
    nextBtn.className = hasAnswer || isLast
        ? 'bg-blue-600 hover:bg-blue-500 text-white px-8 py-2 rounded-lg font-bold shadow-lg shadow-blue-900/20 transition-colors'
        : 'border border-slate-600 text-slate-400 hover:text-white hover:border-slate-400 px-6 py-2 rounded-lg font-medium transition-colors';
}

// Questions wrap to one or two (on narrow screens, more) lines. Reserve the height of the
// longest one at the current width so the answers don't jump up and down between questions.
function reserveQuestionHeight() {
    const probe = questionText.cloneNode(false);
    probe.removeAttribute('id');
    probe.style.cssText = `display:block; position:absolute; visibility:hidden; pointer-events:none; height:auto; min-height:0; width:${questionText.clientWidth}px`;
    questionText.parentNode.appendChild(probe);

    let tallest = 0;
    quizData.forEach((q) => {
        probe.textContent = `${q.id}. ${q.question}`;
        tallest = Math.max(tallest, probe.offsetHeight);
    });
    probe.remove();

    questionText.style.minHeight = `${tallest}px`;
}

let resizeTimer = null;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (!quizContainer.classList.contains('hidden')) reserveQuestionHeight();
    }, 150);
});

function updateProgressBar() {
    let progressContainer = document.getElementById('progress-container');
    if (!progressContainer) {
        progressContainer = document.createElement('div');
        progressContainer.id = 'progress-container';
        progressContainer.className = 'w-full mb-4';
        quizContainer.insertBefore(progressContainer, quizContainer.firstChild);
    }

    const nodes = quizData.map((question, index) => {
        const isCurrent = index === quizState.currentQuestionIndex;
        const isAnswered = quizState.answers[index] !== 0;
        const isSkipped = index < quizState.currentQuestionIndex && !isAnswered;
        const state = isCurrent ? 'current' : (isAnswered ? 'completed' : (isSkipped ? 'skipped' : 'unseen'));
        const stateClasses = {
            current: 'bg-blue-400 border-white ring-2 ring-blue-400/40 scale-125',
            completed: 'bg-green-400 border-green-200',
            skipped: 'bg-orange-400 border-orange-200',
            unseen: 'bg-slate-700 border-slate-500'
        };

        const endpointLabel = index === 0 || index === quizData.length - 1 ? question.id : '';
        const nodeSize = endpointLabel ? 'w-5 h-5 text-[7px]' : 'w-3 h-3';
        return `<span class="${nodeSize} flex-shrink-0 rounded-full border ${stateClasses[state]} transition-all duration-200 flex items-center justify-center font-bold" title="Question ${question.id}: ${state}">${endpointLabel}</span>`;
    }).join('<span class="h-px flex-1 bg-slate-600"></span>');

    progressContainer.innerHTML = `
        <div class="flex items-center gap-1" aria-label="Question progress">
            ${nodes}
        </div>
        <div class="flex items-center justify-between mt-3 text-xs uppercase tracking-widest">
            <span class="text-blue-300">Question ${quizState.currentQuestionIndex + 1} of ${quizData.length}</span>
            <span class="text-slate-500"><i class="inline-block w-2 h-2 rounded-full bg-green-400 mr-1"></i>Answered <i class="inline-block w-2 h-2 rounded-full bg-orange-400 ml-3 mr-1"></i>Skipped</span>
        </div>
    `;
}

function selectAnswer(score) {
    track('question_answered', {
        question_number: quizState.currentQuestionIndex + 1,
        question_category: quizData[quizState.currentQuestionIndex].category,
    });
    quizState.answers[quizState.currentQuestionIndex] = score;
    saveState();
    renderQuestion();
    startAutoAdvance();
}

function startAutoAdvance() {
    if (autoAdvanceTimer) clearInterval(autoAdvanceTimer);
    
    let count = 3;
    const updateBtn = () => nextBtn.textContent = `${uiText.quiz.next_button} in ${count}`;
    
    updateBtn();
    
    // Allow user to click to advance immediately
    nextBtn.onclick = () => {
        clearInterval(autoAdvanceTimer);
        nextQuestion();
    };

    autoAdvanceTimer = setInterval(() => {
        count--;
        if (count > 0) {
            updateBtn();
        } else {
            clearInterval(autoAdvanceTimer);
            nextQuestion();
        }
    }, 500); // 0.5 second intervals
}

function nextQuestion() {
    if (autoAdvanceTimer) clearInterval(autoAdvanceTimer);
    if (quizState.currentQuestionIndex < quizData.length - 1) {
        if (quizState.answers[quizState.currentQuestionIndex] === 0) {
            const question = quizData[quizState.currentQuestionIndex];
            track('question_skipped', {
                question_number: question.id,
                question_category: question.category,
            }, { once: true });
        }
        quizState.currentQuestionIndex++;
        renderQuestion();
    } else {
        // Check for unanswered questions (scored as 0)
        const unansweredCount = quizState.answers.filter(score => score === 0).length;

        // A quiz with nothing answered has no result to show, so send them back to the start.
        if (unansweredCount === quizData.length) {
            alert(uiText.results.no_answers_warning);
            quizState.currentQuestionIndex = 0;
            renderQuestion();
            return;
        }

        if (unansweredCount > 0) {
            const proceed = confirm(uiText.results.unanswered_warning.replace('{{count}}', unansweredCount));
            if (!proceed) {
                // Jump to the first unanswered question
                const firstMissedIndex = quizState.answers.findIndex(score => score === 0);
                if (firstMissedIndex !== -1) {
                    quizState.currentQuestionIndex = firstMissedIndex;
                    renderQuestion();
                }
                return;
            }
            quizState.answers.forEach((score, index) => {
                if (score === 0) {
                    const question = quizData[index];
                    track('question_skipped', {
                        question_number: question.id,
                        question_category: question.category,
                    }, { once: true });
                }
            });
        }
        finishQuiz();
    }
}

function prevQuestion() {
    if (quizState.currentQuestionIndex > 0) {
        quizState.currentQuestionIndex--;
        renderQuestion();
    }
}

function getArchetype(score) {
    if (score >= 1 && score <= 29) return { level: 1, name: 'Zombie Clickslave' };
    if (score >= 30 && score <= 44) return { level: 2, name: 'Unconscious Doomscroller' };
    if (score >= 45 && score <= 55) return { level: 3, name: 'Digital Drifter' };
    if (score >= 56 && score <= 68) return { level: 4, name: 'Intentional Architect' };
    if (score >= 69 && score <= 75) return { level: 5, name: 'Digital Sovereign' };
    return { level: 0, name: 'Unknown' };
}

const pillarDefinitions = {
    Physiological: { min: 2, max: 10, weakness: 'Digital Fatigue', categories: ['Environment'] },
    Psychological: { min: 6, max: 30, weakness: 'Mental Overload', categories: ['Agency', 'Psychology', 'Impact'] },
    Social: { min: 2, max: 10, weakness: 'Connection Gap', categories: ['Social'] },
    Cognitive: { min: 5, max: 25, weakness: 'Information Haze', categories: ['Systems', 'Focus', 'Creation'] },
};

function getWeakestPillar(answers) {
    const scores = Object.fromEntries(Object.keys(pillarDefinitions).map((pillar) => [pillar, 0]));

    answers.forEach((score, index) => {
        const category = quizData[index].category;
        const pillar = Object.keys(pillarDefinitions).find((key) => pillarDefinitions[key].categories.includes(category));
        if (pillar) scores[pillar] += score;
    });

    return Object.keys(pillarDefinitions).reduce((weakest, pillar) => {
        const definition = pillarDefinitions[pillar];
        const percent = ((scores[pillar] - definition.min) / (definition.max - definition.min)) * 100;
        return !weakest || percent < weakest.percent
            ? { name: pillar, weakness: definition.weakness, percent }
            : weakest;
    }, null);
}

async function finishQuiz() {
    const totalScore = quizState.answers.reduce((acc, score) => acc + score, 0);
    const archetype = getArchetype(totalScore);
    track('quiz_completed', { total_score: totalScore, archetype_level: archetype.level });
    quizState.completed = true;
    saveState();

    // Show loading state
    nextBtn.textContent = uiText.quiz.calculating_button;
    nextBtn.disabled = true;

    try {
        const response = await fetch('/.netlify/functions/submit-score', {
            method: 'POST',
            body: JSON.stringify({ answers: quizState.answers })
        });
        
        if (!response.ok) throw new Error('Submission failed');

        const result = await response.json();
        quizState.researchId = result.researchId;
        saveState(); // Save the researchId to localStorage
        displayResults(result.archetype, result.totalScore);
        maybeAutoSaveRetake();
    } catch (error) {
        console.error("Error submitting score:", error);
        // Fallback: Show local results so the user isn't stuck
        displayResults(archetype, totalScore);
        maybeAutoSaveRetake();
    } finally {
        nextBtn.textContent = uiText.quiz.finish_button;
        nextBtn.disabled = false;
    }
}

function displayResults(archetype, totalScore, { saved = false } = {}) {
    // Re-opening a saved result isn't a new result view, so it's counted separately.
    track(saved ? 'saved_result_viewed' : 'results_viewed', {
        total_score: totalScore,
        archetype_level: archetype.level,
    }, { once: true });
    quizContainer.classList.add('hidden');
    resultContainer.classList.remove('hidden');
    window.scrollTo(0, 0);

    const data = archetypeDetails[archetype.level];
    const weakest = getWeakestPillar(quizState.answers);

    // One card for the archetype and score; the signup box follows directly.
    document.getElementById('result-card').innerHTML = `
        <div class="bg-blue-900/40 rounded-xl p-4 mb-4 border-4 border-blue-500 shadow-lg shadow-blue-900/40">
            <div class="flex items-center text-left">
                <img src="${data.img}" alt="" class="w-20 h-20 rounded-full border-2 border-blue-400 mr-4 object-cover flex-shrink-0 bg-slate-800">
                <div>
                    <div class="${data.color} text-xs font-bold uppercase tracking-widest">Level ${archetype.level}</div>
                    <div class="text-white font-bold text-2xl leading-tight">${data.name}</div>
                </div>
            </div>
            <div class="bg-slate-800/80 rounded p-2 text-center border border-slate-600 mt-3">
                <span class="text-slate-400 text-xs uppercase tracking-widest mr-2">${uiText.results.score_label}</span>
                <span class="text-white font-bold text-xl font-mono">${totalScore} / 75</span>
            </div>
            <div class="text-left mt-3">
                <p class="text-slate-300 text-sm leading-relaxed mb-2">${data.desc}</p>
                <p class="text-slate-300 text-sm leading-relaxed">Your focus area: <strong class="text-white">${weakest.weakness}</strong>. This is the area where a small, deliberate change may give you the greatest lift.</p>
            </div>
        </div>
    `;

    renderReportOffer(archetype.level);

    document.getElementById('explore-title').textContent = uiText.results.explore_title;
    document.getElementById('explore-hint').textContent = uiText.results.explore_hint;
    renderGauge(totalScore, archetype.level);
    renderResultMenu();

    const submitBtn = subscribeForm.querySelector('button');
    submitBtn.textContent = uiText.results.claim_badge_button;
    submitBtn.className = "w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-4 rounded-lg shadow-lg shadow-green-900/20 transition-all";
}

function renderResultMenu() {
    const sections = [
        ['primary-cta', uiText.results.menu_signup],
        ['secondary-ctas', uiText.results.menu_report],
        ['explore', uiText.results.menu_explore],
    ];
    const menu = document.getElementById('result-menu');
    menu.replaceChildren();
    sections.forEach(([id, label]) => {
        const target = document.getElementById(id);
        // The signup box goes away once they've signed up, and so does its menu entry.
        if (target.classList.contains('hidden')) return;
        if (menu.childElementCount) {
            const divider = document.createElement('span');
            divider.className = 'text-slate-600';
            divider.setAttribute('aria-hidden', 'true');
            divider.textContent = '|';
            menu.appendChild(divider);
        }
        const item = document.createElement('button');
        item.type = 'button';
        item.dataset.section = id;
        item.className = 'py-2 uppercase font-bold hover:text-white';
        item.textContent = label;
        item.addEventListener('click', () => {
            track('results_menu_clicked', { section: id });
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        menu.appendChild(item);
    });
}

// Shown with the results, signup or not: checkout doesn't need an email from us.
function renderReportOffer(level) {
    const offer = document.getElementById('secondary-ctas');
    offer.innerHTML = `
        <div class="text-left">
            <h3 class="text-lg font-bold text-white mb-2">${uiText.results.report_pitch_title}</h3>
            <p class="text-slate-300 text-sm mb-2">${uiText.results.report_pitch_intro}</p>
            <ul class="list-disc pl-5 space-y-1 text-sm text-slate-300">
                ${uiText.results.report_pitch_points.map((point) => `<li>${point}</li>`).join('')}
            </ul>
        </div>
        <a id="payment-btn" href="payment.html?level=${level}" class="block w-full text-center bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-4 px-4 rounded-lg shadow-lg mt-5 transition-colors uppercase tracking-widest border border-yellow-400">${uiText.results.unlock_report_button}</a>
        <p class="text-center text-xs text-slate-400 mt-2">${uiText.results.report_one_time_note}</p>
    `;
    offer.querySelector('#payment-btn').addEventListener('click', () => track('report_cta_clicked', { archetype_level: level }));
}

// The five archetypes on a scale, for exploring. The visitor's own is selected to start with, so
// it is clear what tapping the others will show.
function renderGauge(userScore, userLevel) {
    const minScore = 15;
    const maxScore = 75;
    const percentFor = (score) => Math.min(100, Math.max(0, ((score - minScore) / (maxScore - minScore)) * 100));

    let markersHTML = '';
    for (let level = 1; level <= 5; level++) {
        const data = archetypeDetails[level];
        const percent = percentFor((data.range[0] + data.range[1]) / 2);
        markersHTML += `
            <button type="button" data-level="${level}" aria-label="${data.name}" class="absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2 w-10 h-10 p-1"
                 style="left: ${percent}%">
                <img src="${data.img}" alt="" class="w-8 h-8 max-w-none rounded-full border-2 bg-slate-800 object-cover shadow-lg transition-all">
            </button>
        `;
    }

    const gauge = document.getElementById('score-gauge');
    gauge.innerHTML = `
        <div class="mt-6 mb-4 mx-4 relative select-none">
            <div class="relative h-3 bg-slate-700 rounded-full w-full shadow-inner">
                <div class="absolute top-0 left-0 h-full bg-gradient-to-r from-red-900 via-yellow-900 to-blue-900 rounded-full opacity-60 w-full"></div>
                ${markersHTML}
                <div class="absolute top-1/2 w-1 h-8 bg-white border-2 border-slate-900 -mt-4 transform -translate-x-1/2 z-20 pointer-events-none" style="left: ${percentFor(userScore)}%"></div>
            </div>
        </div>
    `;

    const buttons = gauge.querySelectorAll('button[data-level]');
    const select = (level) => {
        buttons.forEach((button) => {
            const selected = Number(button.dataset.level) === level;
            button.setAttribute('aria-pressed', String(selected));
            button.classList.toggle('z-10', selected);
            const image = button.querySelector('img');
            ['border-white', 'ring-2', 'ring-blue-400', 'scale-125'].forEach((name) => image.classList.toggle(name, selected));
            ['border-slate-600', 'opacity-70'].forEach((name) => image.classList.toggle(name, !selected));
        });
        showProfile(level, level === userLevel);
    };
    buttons.forEach((button) => {
        button.addEventListener('click', () => select(Number(button.dataset.level)));
    });
    select(userLevel);
}

function showProfile(level, isOwn) {
    const data = archetypeDetails[level];
    archetypeLevel.className = 'bg-slate-800 p-5 rounded-lg border border-slate-600 shadow-xl mt-4';
    archetypeLevel.innerHTML = `
        <div class="flex flex-col items-center">
            <div class="text-xs ${isOwn ? 'text-blue-400' : 'text-slate-500'} uppercase tracking-widest mb-2">${isOwn ? uiText.results.your_profile_label : uiText.results.viewing_profile_label}</div>
            <img src="${data.img}" alt="" class="w-20 h-20 rounded-full border-4 border-slate-700 mb-3 object-cover">
            <span class="${data.color} text-sm font-bold tracking-widest uppercase mb-1">Level ${level}</span>
            <h3 class="text-xl font-bold mb-2 ${data.color}">${data.name}</h3>
            <p class="text-slate-300 text-sm leading-relaxed">${data.desc}</p>
        </div>
    `;
}

async function handleSubscription(event) {
    event.preventDefault();
    await submitSignup(emailInput.value);
}

// If the automatic save after a retake fails, fall back to the normal signup form (with the
// email filled in) so the visitor can retry rather than silently losing their new score.
function revealFormAfterFailedAutoSave(auto, email) {
    if (!auto) return;
    document.getElementById('primary-cta').classList.remove('hidden');
    renderResultMenu();
    emailInput.value = email;
}

async function submitSignup(email, { auto = false } = {}) {
    track('signup_submitted', { auto_retake: auto });
    const totalScore = quizState.answers.reduce((acc, score) => acc + score, 0);
    const archetype = getArchetype(totalScore);

    const submitBtn = subscribeForm.querySelector('button');
    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = '...';
    submitBtn.disabled = true;
    subscribeMessage.textContent = '';
    subscribeMessage.className = 'text-sm mt-2'; // Reset classes

    try {
        const response = await fetch('/.netlify/functions/subscribe', {
            method: 'POST',
            body: JSON.stringify({
                email,
                archetype_segment: archetype.level,
                total_score: totalScore,
                researchId: quizState.researchId
            })
        });
        
        const data = await response.json();

        if(response.ok) {
            // Handle Returning User Progress Message
            // In retake mode we know their previous score, so compare against that. The server's
            // score_diff is measured from their very first score, which isn't "last time".
            let scoreDiff = data.score_diff;
            if (auto && retakeContext && retakeContext.previousScore != null) {
                scoreDiff = totalScore - Number(retakeContext.previousScore);
            }

            if (data.status === 'updated' && scoreDiff !== undefined && scoreDiff !== null) {
                let msg = data.message;
                if (scoreDiff > 0) msg = uiText.results.subscription.welcome_back_improved.replace('{{score_diff}}', scoreDiff);
                else if (scoreDiff < 0) msg = uiText.results.subscription.welcome_back_declined.replace('{{score_diff}}', Math.abs(scoreDiff));
                else msg = uiText.results.subscription.welcome_back_unchanged;
                subscribeMessage.textContent = msg;
            } else {
                subscribeMessage.textContent = data.message;
            }
            subscribeMessage.classList.add('text-green-600');
            track('signup_completed', { auto_retake: auto });
            showProgressMessage(subscribeMessage.textContent);

            // The retake is recorded, so leave retake mode.
            retakeContext = null;
            try { sessionStorage.removeItem(RETAKE_STORAGE_KEY); } catch (error) { /* ignore */ }

            // Persisted separately from QUIZ_STORAGE_KEY (which gets cleared below)
            // so payment.html can pre-fill the Stripe Checkout email and guarantee
            // it matches the marketing_leads row the webhook needs to update.
            localStorage.setItem(LEAD_EMAIL_STORAGE_KEY, email);
            emailInput.value = '';

            // Clear the saved quiz state
            localStorage.removeItem(QUIZ_STORAGE_KEY);

            // The signup box has done its job; the report offer stays where it is.
            document.getElementById('primary-cta').classList.add('hidden');
            renderResultMenu();

        } else {
            track('signup_failed', { status_code: response.status });
            subscribeMessage.textContent = data.error || uiText.results.subscription.error;
            subscribeMessage.classList.add('text-red-600');
            console.error("Subscription failed:", data);
            revealFormAfterFailedAutoSave(auto, email);
        }
    } catch (error) {
        track('signup_failed', { error_type: 'network' });
        console.error("Error subscribing:", error);
        subscribeMessage.textContent = uiText.results.subscription.error;
        subscribeMessage.classList.add('text-red-600');
        revealFormAfterFailedAutoSave(auto, email);
    } finally {
        submitBtn.textContent = originalBtnText;
        submitBtn.disabled = false;
    }
}


// nextBtn listener is now handled dynamically in renderQuestion/startAutoAdvance
prevBtn.addEventListener('click', prevQuestion);
subscribeForm.addEventListener('submit', handleSubscription);
// signup_started once fired for far more people than ever saw results. Count it only for a real
// focus on a visible box, and record anything else separately so the source can be found.
emailInput.addEventListener('focus', (event) => {
    const resultsShown = !resultContainer.classList.contains('hidden');
    if (event.isTrusted && resultsShown) track('signup_started', {}, { once: true });
    else track('email_focus_unexpected', { trusted: event.isTrusted, results_shown: resultsShown }, { once: true });
});

window.addEventListener('pagehide', () => {
    // Not started (still on the opening screen), or already finished: not an abandonment.
    if (!quizStarted) return;
    if (!resultContainer.classList.contains('hidden')) return;
    track('quiz_abandoned', {
        last_question_number: quizState.currentQuestionIndex + 1,
        answered_questions: quizState.answers.filter((score) => score !== 0).length,
    });
});

// Initial render
initApp();

