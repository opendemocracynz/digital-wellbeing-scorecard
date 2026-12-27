const uiText = {
    "splash": {
        "title": "Digital Wellbeing<br><span class='text-blue-400'>Score</span>",
        "headline": "Which digital archetype are you?",
        "campaign_headlines": {
            "ban": "Is social media your main concern for your digital wellbeing? Take the test and find out."
        },
        "ad_openings": {
            "round-1": {
                "subtitle": "15 questions, 3 minutes, free. Get your score and one area to work on.",
                "headlines": {
                    "curiosity": "How healthy is your digital life?",
                    "habit": "Is your phone beside you when you sleep?",
                    "outcome": "Which habits are dragging you down?"
                }
            }
        },
        "subtitle": "A free 3-minute scorecard: 15 questions.",
        "brand": "Digital Wellbeing Score",
        "see_result_button": "See my result",
        "retake_again_button": "Retake the quiz",
        "assessment_button": "Begin Assessment",
        "resume_button": "Resume Assessment",
        "retake_button": "Begin Retake",
        "retake_welcome": "Welcome back{{name}}!",
        "retake_summary": "Last time you scored <strong class='text-white'>{{score}} / 75</strong> ({{archetype}}). Retake the scorecard to see how your habits have moved.",
        "retake_generic": "Retake the scorecard to see how your habits have moved since last time.",
        "clear_progress_button": "Clear Progress & Restart"
    },
    "quiz": {
        "question_placeholder": "Question goes here...",
        "category_placeholder": "Category",
        "previous_button": "Previous",
        "next_button": "Next",
        "skip_button": "Skip",
        "finish_button": "Finish",
        "calculating_button": "Calculating..."
    },
    "results": {
        "title": "Your Digital Archetype",
        "score_label": "Score",
        "subscribe_cta_main": "Track your progress",
        "subscribe_cta_details": "Get your results and four-pillar breakdown by email, a quick tip to try, and a reminder to retest in one month and three, so you can see your progress.",
        "campaign_cta_details": "Get your results and four-pillar breakdown by email, a quick tip to try, and a reminder to retest in one month and three, so you can see your progress.",
        "email_placeholder": "Enter your email",
        "subscribe_button": "Subscribe",
        "claim_badge_button": "Remind me to retest in a month",
        "explore_title": "Explore all archetypes",
        "explore_hint": "Click on each profile for more info",
        "your_profile_label": "Your archetype",
        "menu_signup": "Email me more",
        "menu_report": "Full report",
        "menu_explore": "Explore all archetypes",
        "unsubscribe_info": "Unsubscribe at any time",
        "report_pitch_title": "Your full report",
        "report_pitch_intro": "Get a report on your archetype that helps you:",
        "report_pitch_points": [
            "Understand the four pillars that make up your digital wellbeing",
            "See what the research shows",
            "Take on a 7-day challenge to actively improve your digital wellbeing"
        ],
        "report_one_time_note": "One-time purchase. Not a subscription.",
        "unlock_report_button": "🔓 Unlock Full Report",
        "viewing_profile_label": "Viewing Profile",
        "no_answers_warning": "Please answer at least one question to see your result.",
        "unanswered_warning": "You have skipped {{count}} questions.<br/>Unanswered questions will be scored as zero (Zombie Mode). Do you want to proceed?<br/>Click OK to submit, or Cancel to go back to the missed questions.",
        "subscription": {
            "welcome_back_improved": "Welcome back! You improved by {{score_diff}} points! 🚀",
            "welcome_back_declined": "Welcome back. Your score dropped by {{score_diff}} points.",
            "welcome_back_unchanged": "Welcome back. Your score is unchanged.",
            "error": "Something went wrong. Please try again."
        }
    },
    "archetypes": {
        "1": {
            "name": "Zombie Clickslave",
            "range": [15, 29],
            "desc": "Driven by compulsion. Technology dictates your schedule, mood, and attention span. Immediate intervention recommended.",
            "color": "text-red-500",
            "bg": "bg-red-500",
            "img": "/images/level-1.png",
            "cta": "Reclaim your agency. Immediate intervention recommended to break the cycle."
        },
        "2": {
            "name": "Unconscious Doomscroller",
            "range": [30, 44],
            "desc": "High regret, low friction. You lose hours to screens without meaning to, but you are aware of the pain.",
            "color": "text-orange-500",
            "bg": "bg-orange-500",
            "img": "/images/level-2.png",
            "cta": "Stop the scroll. Learn to build \"circuit breakers\" into your day."
        },
        "3": {
            "name": "Digital Drifter",
            "range": [45, 55],
            "desc": "Reactive and distracted. You function okay, but your attention is constantly fragmented by pings and buzzes.",
            "color": "text-yellow-400",
            "bg": "bg-yellow-400",
            "img": "/images/level-3.png",
            "cta": "Focus your attention. Move from reactive habits to proactive systems."
        },
        "4": {
            "name": "Intentional Architect",
            "range": [56, 68],
            "desc": "Systematized and proactive. You use tools to block distractions, though you still fight the occasional battle.",
            "color": "text-blue-400",
            "bg": "bg-blue-400",
            "img": "/images/level-4.png",
            "cta": "Optimize your flow. Fine-tune your environment for deep work."
        },
        "5": {
            "name": "Digital Sovereign",
            "range": [69, 75],
            "desc": "The master level. Technology is a precision instrument that serves you. You are fully present offline.",
            "color": "text-purple-400",
            "bg": "bg-purple-400",
            "img": "/images/level-5.png",
            "cta": "Maintain your sovereignty. Lead others by example."
        }
    }
};

export default uiText;
