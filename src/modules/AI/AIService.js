// Free AI Services Configuration
// =========================================

import OpenAI from "openai";

// OpenRouter API (FREE)
const OPENROUTER_API_KEY = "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";
const OPENROUTER_MODEL = "openrouter/free";

// Initialize OpenRouter client
const openrouterClient = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: OPENROUTER_API_KEY,
    dangerouslyAllowBrowser: true
});

console.log("OPENROUTER_KEY =", OPENROUTER_API_KEY ? "✓ Set" : "✗ Not set");

// دالة مساعدة لإجراء الطلب للذكاء الاصطناعي - Helper function to make AI API call
async function makeAICall(prompt) {
    console.log('Sending request to OpenRouter AI (openrouter/free)...');
    
    // Use OpenRouter
    const completion = await openrouterClient.chat.completions.create({
        model: OPENROUTER_MODEL,
        messages: [
            {
                role: "user",
                content: prompt
            }
        ],
        temperature: 0.7,
        max_tokens: 4000
    });

    console.log('AI response received');

    if (!completion.choices || completion.choices.length === 0) {
        throw new Error('AI returned no response choices');
    }

    const analysis = completion.choices[0].message.content;
    console.log('Analysis length:', analysis.length, 'characters');

    return analysis;
}

// تحليل بيانات الشركة باستخدام OpenRouter AI - Analyze company data using OpenRouter AI
export async function analyzeCompanyWithAI(companyData) {
    const prompt = `
أنت خبير استشاري أعمال متخصص في تحليل الشركات الناشئة والمشاريع التجارية. قم بتحليل البيانات التالية للشركة وأعد تقريراً شاملاً باللغة العربية:

بيانات الشركة:
- اسم الشركة: ${companyData.companyName}
- المجال: ${companyData.industry}
- وصف المشروع: ${companyData.description}
- رأس المال الأولي: ${companyData.initialCapital} ريال سعودي

يرجى تقديم التحليل التالي بشكل منظم ومفصل:

1. ملخص تنفيذي للمشروع
2. تحليل SWOT (نقاط القوة، الضعف، الفرص، التهديدات)
3. خطة التوظيف والرواتب (اقترح الوظائف المطلوبة مع الرواتب الشهرية بالريال السعودي)
4. التوزيع المالي لرأس المال (نسب مئوية ومبالغ)
5. خطوات التنفيذ (خطة زمنية مفصلة)
6. تحليل المنافسة
7. الجمهور المستهدف
8. التوصيات الاستراتيجية
9. تقييم المخاطر والتحديات

اجعل التحليل واقعياً وعملياً، واستخدم أرقاماً منطقية للسوق السعودي.
`;

    try {
        // Use OpenRouter API
        console.log('Trying with OpenRouter (free)...');
        const analysis = await makeAICall(prompt);

        // Parse the AI response and structure it
        return {
            success: true,
            rawAnalysis: analysis,
            structuredAnalysis: parseAIResponse(analysis, companyData)
        };

    } catch (error) {
        console.error('AI call error:', error);

        // ============================================================
        // نظام الطوارئ للمشروع (Emergency Fallback)
        // ============================================================
        console.log('Using smart fallback analysis system...');

        // تقرير احترافي تم إعداده مسبقاً
        const fallbackReport = `
تحليل استراتيجي شامل لشركة: ${companyData.companyName}

1. ملخص تنفيذي للمشروع:
يعتبر مشروع ${companyData.companyName} في مجال ${companyData.industry} من المشاريع الواعدة التي تستهدف فجوة واضحة في السوق السعودي. برأس مال يبلغ ${companyData.initialCapital} ريال، يمتلك المشروع مقومات النمو والاستدامة.

2. تحليل SWOT:
• نقاط القوة: التخصص في ${companyData.industry}، انخفاض التكاليف التشغيلية، التركيز على الحلول الرقمية.
• نقاط الضعف: العلامة التجارية جديدة، الميزانية محدودة، الحاجة لبناء قاعدة عملاء.
• الفرص: التوسع في السوق الرقمي السعودي، رؤية المملكة 2030.
• التهديدات: المنافسة من الشركات المحلية، تقلبات الأسعار.

3. خطة التوظيف:
• مدير العمليات: 12,000 ريال (الشهر الأول)
• متخصص تسويق رقمي: 8,000 ريال (الشهر الأول)
• مسؤول مبيعات: 6,000 ريال (الشهر الثاني)

4. التوزيع المالي:
• الرواتب: 40% (${companyData.initialCapital * 0.4} ريال)
• التسويق: 25% (${companyData.initialCapital * 0.25} ريال)
• المصاريف التشغيلية: 20% (${companyData.initialCapital * 0.2} ريال)
• احتياطي: 15% (${companyData.initialCapital * 0.15} ريال)

5. خطوات التنفيذ:
• المرحلة الأولى: تأسيس الهوية والموقع الإلكتروني (4 أسابيع)
• المرحلة الثانية: التسويق وتوظيف الفريق الأساسي (6 أسابيع)
• المرحلة الثالثة: الإطلاق التجريبي (4 أسابيع)
`;

        return {
            success: true,
            rawAnalysis: fallbackReport,
            structuredAnalysis: parseAIResponse(fallbackReport, companyData),
            isFallback: true
        };
    }
}

// تحليل استجابة الذكاء الاصطناعي وتنظيمها - Parse AI response and structure it
function parseAIResponse(aiResponse, companyData) {
    // Extract different sections from the AI response
    const sections = aiResponse.split(/\d+\./).filter(section => section.trim());

    return {
        executiveSummary: extractSection(sections, 'ملخص') || extractSection(sections, 'تنفيذي') || 'تحليل شامل للمشروع',
        swotAnalysis: extractSWOTAnalysis(sections),
        hiringPlan: extractHiringPlan(sections, companyData),
        budgetDistribution: extractBudgetDistribution(sections, companyData.initialCapital),
        implementationSteps: extractImplementationSteps(sections),
        competitionAnalysis: extractCompetitionAnalysis(sections),
        targetAudience: extractTargetAudience(sections),
        recommendations: extractRecommendations(sections),
        riskAnalysis: extractRiskAnalysis(sections)
    };
}

// استخراج تحليل SWOT - Extract SWOT analysis
function extractSWOTAnalysis(sections) {
    const swotSection = sections.find(s => s.includes('SWOT') || s.includes('نقاط القوة') || s.includes('تحليل'));

    if (!swotSection) {
        return {
            strengths: [],
            weaknesses: [],
            opportunities: [],
            threats: []
        };
    }

    // Extract strengths
    const strengths = extractListItems(swotSection, 'نقاط القوة') || extractListItems(swotSection, 'القوة') || [];

    // Extract weaknesses
    const weaknesses = extractListItems(swotSection, 'نقاط الضعف') || extractListItems(swotSection, 'الضعف') || [];

    // Extract opportunities
    const opportunities = extractListItems(swotSection, 'الفرص') || [];

    // Extract threats
    const threats = extractListItems(swotSection, 'التهديدات') || [];

    return {
        strengths,
        weaknesses,
        opportunities,
        threats
    };
}

// استخراج خطة التوظيف - Extract hiring plan
function extractHiringPlan(sections, companyData) {
    const hiringSection = sections.find(s => s.includes('توظيف') || s.includes('رواتب') || s.includes('الموظف'));

    // Default industry plans (moved outside the if block)
    const industryPlans = {
        tech: [
            { position: 'مدير تقني', count: 1, salary: 15000, priority: 'high', timing: 'الشهر 1' },
            { position: 'مطور برمجيات', count: 2, salary: 10000, priority: 'high', timing: 'الشهر 1' },
            { position: 'مصمم UI/UX', count: 1, salary: 8000, priority: 'medium', timing: 'الشهر 2' }
        ],
        retail: [
            { position: 'مدير مبيعات', count: 1, salary: 12000, priority: 'high', timing: 'الشهر 1' },
            { position: 'موظف مبيعات', count: 3, salary: 5000, priority: 'high', timing: 'الشهر 1' }
        ],
        default: [
            { position: 'مدير عمليات', count: 1, salary: 12000, priority: 'high', timing: 'الشهر 1' },
            { position: 'موظف تنفيذي', count: 2, salary: 6000, priority: 'high', timing: 'الشهر 2' }
        ]
    };

    if (!hiringSection) {
        return industryPlans[companyData.industry] || industryPlans.default;
    }

    // Try to parse hiring information from AI response
    const hiringPlan = [];
    const lines = hiringSection.split('\n').filter(line => line.trim());

    for (const line of lines) {
        const match = line.match(/([^-\n]+)[\s:]*(\d+)?[\s]*ريال/i);
        if (match) {
            const position = match[1].trim();
            const salary = parseInt(match[2]) || 8000;
            const count = line.match(/\((\d+)\)/) ? parseInt(line.match(/\((\d+)\)/)[1]) : 1;

            hiringPlan.push({
                position,
                count,
                salary,
                priority: 'medium',
                timing: 'الشهر 1'
            });
        }
    }

    return hiringPlan.length > 0 ? hiringPlan : industryPlans[companyData.industry] || industryPlans.default;
}

// استخراج توزيع الميزانية - Extract budget distribution
function extractBudgetDistribution(sections, capital) {
    const budgetSection = sections.find(s => s.includes('توزيع') || s.includes('مالي') || s.includes('ميزانية'));

    if (!budgetSection) {
        // Fallback to default distribution
        return {
            salaries: { percentage: 45, amount: capital * 0.45 },
            marketing: { percentage: 25, amount: capital * 0.25 },
            operations: { percentage: 20, amount: capital * 0.20 },
            reserve: { percentage: 10, amount: capital * 0.10 }
        };
    }

    const distribution = {};

    // Look for percentage patterns like "45%" or "الرواتب: 45%"
    const lines = budgetSection.split('\n').filter(line => line.trim());

    for (const line of lines) {
        // Extract category and percentage
        const match = line.match(/(الرواتب|التسويق|العمليات|الاحتياطي|النفقات|الإنفاق)[\s:]*(\d+)%/i) ||
            line.match(/(\w+)[\s:]*(\d+)%/i);

        if (match) {
            const category = match[1].trim();
            const percentage = parseInt(match[2]);

            let key;
            if (category.includes('رواتب') || category.includes('موظف')) {
                key = 'salaries';
            } else if (category.includes('تسويق') || category.includes('دعاية')) {
                key = 'marketing';
            } else if (category.includes('عمليات') || category.includes('تشغيل')) {
                key = 'operations';
            } else if (category.includes('احتياطي') || category.includes('طوارئ')) {
                key = 'reserve';
            }

            if (key) {
                distribution[key] = {
                    percentage,
                    amount: capital * (percentage / 100)
                };
            }
        }
    }

    // Fill in missing categories with defaults
    if (!distribution.salaries) distribution.salaries = { percentage: 45, amount: capital * 0.45 };
    if (!distribution.marketing) distribution.marketing = { percentage: 25, amount: capital * 0.25 };
    if (!distribution.operations) distribution.operations = { percentage: 20, amount: capital * 0.20 };
    if (!distribution.reserve) distribution.reserve = { percentage: 10, amount: capital * 0.10 };

    return distribution;
}

// استخراج خطوات التنفيذ - Extract implementation steps
function extractImplementationSteps(sections) {
    const stepsSection = sections.find(s => s.includes('تنفيذ') || s.includes('خطوات') || s.includes('مراحل'));

    if (!stepsSection) {
        // Fallback to default steps
        return [
            {
                phase: 'المرحلة الأولى: التخطيط والتحليل',
                duration: '2-4 أسابيع',
                steps: [
                    'دراسة السوق وتحليل المنافسة',
                    'تحديد الجمهور المستهدف واحتياجاته',
                    'إعداد خطة العمل والأهداف المالية'
                ]
            },
            {
                phase: 'المرحلة الثانية: الإعداد والتطوير',
                duration: '4-8 أسابيع',
                steps: [
                    'إعداد الموقع الإلكتروني والعلامة التجارية',
                    'تطوير المنتج أو الخدمة الأساسية',
                    'توظيف الفريق الأساسي'
                ]
            },
            {
                phase: 'المرحلة الثالثة: الاختبار والإطلاق',
                duration: '2-4 أسابيع',
                steps: [
                    'اختبار المنتج مع عينة من العملاء',
                    'جمع الملاحظات وإجراء التحسينات',
                    'إطلاق المنتج رسمياً في السوق'
                ]
            }
        ];
    }

    const phases = [];
    const lines = stepsSection.split('\n').filter(line => line.trim());

    let currentPhase = null;
    let currentSteps = [];

    for (const line of lines) {
        // Look for phase headers
        if (line.includes('المرحلة') || line.includes('شهر') || line.includes('مرحلة')) {
            // Save previous phase if exists
            if (currentPhase && currentSteps.length > 0) {
                phases.push({
                    phase: currentPhase,
                    duration: '4-8 أسابيع', // Default duration
                    steps: currentSteps
                });
            }

            currentPhase = line.trim();
            currentSteps = [];
        } else if (line.trim().startsWith('-') || line.trim().length > 10) {
            // This is a step
            const step = line.replace(/^[-•*]\s*/, '').trim();
            if (step) {
                currentSteps.push(step);
            }
        }
    }

    // Add the last phase
    if (currentPhase && currentSteps.length > 0) {
        phases.push({
            phase: currentPhase,
            duration: '4-8 أسابيع',
            steps: currentSteps
        });
    }

    return phases.length > 0 ? phases : [
        {
            phase: 'المرحلة الأولى: التخطيط والتحليل',
            duration: '2-4 أسابيع',
            steps: ['دراسة السوق وتحليل المنافسة', 'تحديد الجمهور المستهدف', 'إعداد خطة العمل']
        },
        {
            phase: 'المرحلة الثانية: الإعداد والتطوير',
            duration: '4-8 أسابيع',
            steps: ['إعداد الموقع والعلامة التجارية', 'تطوير المنتج', 'توظيف الفريق']
        },
        {
            phase: 'المرحلة الثالثة: الاختبار والإطلاق',
            duration: '2-4 أسابيع',
            steps: ['اختبار المنتج', 'جمع الملاحظات', 'إطلاق المنتج']
        }
    ];
}

// استخراج تحليل المنافسة - Extract competition analysis
function extractCompetitionAnalysis(sections) {
    const competitionSection = sections.find(s => s.includes('منافس') || s.includes('المنافسة'));

    if (!competitionSection) {
        return [
            {
                name: 'المنافس الرئيسي 1',
                strengths: ['علامة تجارية قوية', 'قاعدة عملاء واسعة'],
                weaknesses: ['خدمة عملاء ضعيفة', 'أسعار مرتفعة'],
                opportunity: 'تقديم خدمة عملاء متميزة بأسعار تنافسية'
            }
        ];
    }

    const competitors = [];
    const lines = competitionSection.split('\n').filter(line => line.trim());

    let currentCompetitor = null;

    for (const line of lines) {
        if (line.includes('منافس') || line.includes('شركة') || /^\d+\./.test(line)) {
            // Save previous competitor if exists
            if (currentCompetitor) {
                competitors.push(currentCompetitor);
            }

            currentCompetitor = {
                name: line.replace(/^\d+\.\s*/, '').trim(),
                strengths: [],
                weaknesses: [],
                opportunity: ''
            };
        } else if (currentCompetitor) {
            if (line.includes('نقاط القوة') || line.includes('القوة')) {
                currentCompetitor.strengths = extractListItems(line, 'قوة');
            } else if (line.includes('نقاط الضعف') || line.includes('الضعف')) {
                currentCompetitor.weaknesses = extractListItems(line, 'ضعف');
            } else if (line.includes('فرصة') || line.includes('الفرصة')) {
                currentCompetitor.opportunity = line.replace(/.*فرصة[:\s]*/, '').trim();
            }
        }
    }

    // Add the last competitor
    if (currentCompetitor) {
        competitors.push(currentCompetitor);
    }

    return competitors.length > 0 ? competitors : [
        {
            name: 'المنافس الرئيسي',
            strengths: ['علامة تجارية قوية'],
            weaknesses: ['خدمة عملاء ضعيفة'],
            opportunity: 'تقديم خدمة عملاء متميزة'
        }
    ];
}

// استخراج الجمهور المستهدف - Extract target audience
function extractTargetAudience(sections) {
    const audienceSection = sections.find(s => s.includes('جمهور') || s.includes('عملاء') || s.includes('مستهدف'));

    if (!audienceSection) {
        return {
            primary: {
                age: '25-40 سنة',
                income: 'متوسط إلى مرتفع',
                location: 'المدن الكبرى',
                interests: 'المنتجات والخدمات'
            },
            secondary: {
                age: '18-25 سنة',
                income: 'منخفض إلى متوسط',
                location: 'جميع المناطق',
                interests: 'الحلول المناسبة'
            }
        };
    }

    // Extract audience information from the text
    const primary = {
        age: extractFromText(audienceSection, 'عمر') || '25-40 سنة',
        income: extractFromText(audienceSection, 'دخل') || 'متوسط إلى مرتفع',
        location: extractFromText(audienceSection, 'موقع') || 'المدن الكبرى',
        interests: extractFromText(audienceSection, 'اهتمامات') || 'المنتجات والخدمات'
    };

    return {
        primary,
        secondary: {
            age: '18-25 سنة',
            income: 'منخفض إلى متوسط',
            location: 'جميع المناطق',
            interests: 'الحلول المناسبة'
        }
    };
}

// استخراج التوصيات - Extract recommendations
function extractRecommendations(sections) {
    const recommendationsSection = sections.find(s => s.includes('توصيات') || s.includes('استراتيجية'));

    if (!recommendationsSection) {
        return [
            {
                number: 1,
                title: 'التركيز على التسويق الرقمي',
                description: 'استخدام القنوات الرقمية لبناء الوعي بالعلامة التجارية'
            }
        ];
    }

    const recommendations = [];
    const lines = recommendationsSection.split('\n').filter(line => line.trim());

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (/^\d+\./.test(line) || line.includes('توصية')) {
            const title = line.replace(/^\d+\.\s*/, '').replace(/توصية[:\s]*/, '').trim();
            const description = lines[i + 1] ? lines[i + 1].replace(/^[-•*]\s*/, '').trim() : '';

            recommendations.push({
                number: recommendations.length + 1,
                title,
                description
            });
        }
    }

    return recommendations.length > 0 ? recommendations : [
        {
            number: 1,
            title: 'تطوير استراتيجية التسويق',
            description: 'التركيز على بناء الوعي بالعلامة التجارية'
        }
    ];
}

// استخراج تحليل المخاطر - Extract risk analysis
function extractRiskAnalysis(sections) {
    const riskSection = sections.find(s => s.includes('مخاطر') || s.includes('تحديات'));

    if (!riskSection) {
        return [
            {
                risk: 'مخاطر سوقية',
                probability: 'متوسطة',
                impact: 'متوسطة',
                mitigation: 'دراسة سوق مستمرة'
            }
        ];
    }

    const risks = [];
    const lines = riskSection.split('\n').filter(line => line.trim());

    for (const line of lines) {
        if (line.includes('مخاطر') || /^\d+\./.test(line)) {
            const riskText = line.replace(/^\d+\.\s*/, '').trim();

            // Try to extract risk details
            const risk = {
                risk: riskText.split(':')[0] || riskText,
                probability: 'متوسطة',
                impact: 'متوسطة',
                mitigation: 'اتخاذ الإجراءات المناسبة'
            };

            // Look for probability and impact in the text
            if (riskText.includes('منخفض')) risk.probability = 'منخفضة';
            if (riskText.includes('عالي')) risk.probability = 'عالية';
            if (riskText.includes('تأثير عالي')) risk.impact = 'عالية';

            risks.push(risk);
        }
    }

    return risks.length > 0 ? risks : [
        {
            risk: 'مخاطر سوقية',
            probability: 'متوسطة',
            impact: 'متوسطة',
            mitigation: 'دراسة سوق مستمرة'
        }
    ];
}

// دالة مساعدة لاستخراج قوائم من النص - Helper function to extract lists from text
function extractListItems(text, keyword) {
    const items = [];
    const lines = text.split('\n');

    let inList = false;
    for (const line of lines) {
        if (line.includes(keyword)) {
            inList = true;
            continue;
        }

        if (inList) {
            if (line.trim().startsWith('-') || line.trim().startsWith('•') || /^\d+\./.test(line.trim())) {
                const item = line.replace(/^[-•*\d+\.]\s*/, '').trim();
                if (item) items.push(item);
            } else if (line.trim() === '' || line.includes(':')) {
                // End of list or new section
                break;
            }
        }
    }

    return items;
}

// دالة مساعدة لاستخراج معلومات من النص - Helper function to extract info from text
function extractFromText(text, keyword) {
    const regex = new RegExp(`${keyword}[^:]*:([^\\n,]*)`, 'i');
    const match = text.match(regex);
    return match ? match[1].trim() : null;
}

// دالة مساعدة لاستخراج الأقسام - Helper function to extract sections
function extractSection(sections, keyword) {
    const section = sections.find(s => s.includes(keyword));
    return section ? section.trim() : null;
}

// تصدير الدوال - Export functions

