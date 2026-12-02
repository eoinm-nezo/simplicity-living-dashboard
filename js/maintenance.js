// Maintenance & Life Cycle Cost Calculator
//
// Capital-replacement schedule modelled on a NZ Long Term Maintenance Plan
// (Unit Titles Act 2010). Element groups and life expectancies follow the
// Opus / NAMS LTMP structure; costs are indicative for a single representative
// Simplicity apartment building (like-for-like, common areas, excl GST/inflation).
// Routine operational servicing (annual washing, lamp replacement, lift and
// fire-system servicing contracts) sits in the Body Corporate operating budget
// per UTA 2010 Reg 30 and is deliberately excluded here.

const maintenanceItems = [
    // group, name, life expectancy (yrs), cost per replacement cycle
    { group: 'Exterior',     name: 'Exterior painting — soffits & eaves',        life: 8,  cost: 7500 },
    { group: 'Exterior',     name: 'Roofing — Colorsteel replacement',           life: 35, cost: 90000 },
    { group: 'Exterior',     name: 'Roofing — PVC spouting & downpipes',         life: 20, cost: 12000 },
    { group: 'Exterior',     name: 'Cladding — garage & entry doors',            life: 20, cost: 6000 },
    { group: 'Exterior',     name: 'Exterior lighting — bulkhead fittings',      life: 15, cost: 3000 },

    { group: 'Grounds',      name: 'Paving — carpark line marking',              life: 5,  cost: 3000 },
    { group: 'Grounds',      name: 'Paving — asphalt driveway repairs',          life: 10, cost: 5600 },
    { group: 'Grounds',      name: 'Fencing & gates — repaint / replace',        life: 8,  cost: 1500 },

    { group: 'Fire & Safety', name: 'Fire protection — smoke & heat detectors',  life: 15, cost: 45000 },
    { group: 'Fire & Safety', name: 'Fire protection — alarm panel',             life: 20, cost: 8000 },

    { group: 'Interior',     name: 'Interior painting — lobbies, stairs, carpark', life: 10, cost: 28000 },
    { group: 'Interior',     name: 'Interior lighting — LED & emergency / exit', life: 15, cost: 16000 },
    { group: 'Interior',     name: 'Carpentry — door closers & hardware',        life: 25, cost: 3000 },

    { group: 'Services',     name: 'Security — card readers, keypads, control',  life: 12, cost: 14000 },
    { group: 'Services',     name: 'Electrical — garage & gate motors / controls', life: 15, cost: 9400 },
    { group: 'Services',     name: 'Electrical — distribution switchboards',      life: 40, cost: 12000 },
    { group: 'Services',     name: 'Lift — modernisation',                       life: 20, cost: 35000 },
    { group: 'Services',     name: 'Ventilation — common-area HRV & fans',       life: 18, cost: 22000 },
    { group: 'Services',     name: 'Plumbing — booster pumps & valves',          life: 20, cost: 8000 }
];

// Replacement years (multiples of life expectancy) that fall within `period`.
function replacementYears(life, period) {
    const yrs = [];
    for (let y = life; y <= period; y += life) yrs.push(y);
    return yrs;
}

// Yearly capital expenditure over a horizon, from the replacement cycles.
function expenditureSeries(horizon) {
    const exp = new Array(horizon + 1).fill(0);
    maintenanceItems.forEach(item => {
        for (let y = item.life; y <= horizon; y += item.life) exp[y] += item.cost;
    });
    return exp;
}

// Recommended flat annual provision, set from a long (35-yr) horizon so it is
// stable regardless of the period the user is viewing. Rounded to $500.
const PLAN_HORIZON = 35;
const recommendedProvision = (function () {
    const exp = expenditureSeries(PLAN_HORIZON);
    const total = exp.reduce((a, b) => a + b, 0);
    return Math.ceil(total / PLAN_HORIZON / 500) * 500;
})();

let fundChartInstance = null;

// Build the grouped schedule table + the maintenance-fund cash-flow chart.
function updateSchedule() {
    const years = parseInt(document.getElementById('yearRange').value);
    document.getElementById('yearDisplay').textContent = years;

    const tbody = document.getElementById('scheduleBody');
    tbody.innerHTML = '';

    let totalCost = 0;
    let currentGroup = null;

    maintenanceItems.forEach(item => {
        if (item.group !== currentGroup) {
            currentGroup = item.group;
            const gh = document.createElement('tr');
            gh.className = 'group-row';
            gh.innerHTML = `<td colspan="5">${item.group}</td>`;
            tbody.appendChild(gh);
        }

        const yrs = replacementYears(item.life, years);
        const occurrences = yrs.length;
        const itemTotal = occurrences * item.cost;
        totalCost += itemTotal;

        const row = document.createElement('tr');
        if (occurrences === 0) row.className = 'beyond-period';
        const yearsHint = occurrences
            ? `${occurrences} <small>(yr ${yrs.join(', ')})</small>`
            : '<small>beyond period</small>';
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.life} yrs</td>
            <td>$${item.cost.toLocaleString()}</td>
            <td>${yearsHint}</td>
            <td>${itemTotal ? '$' + itemTotal.toLocaleString() : '—'}</td>
        `;
        tbody.appendChild(row);
    });

    document.getElementById('totalCost').textContent = '$' + totalCost.toLocaleString();

    const prov = document.getElementById('provisionNote');
    if (prov) {
        prov.innerHTML = `Recommended annual Long Term Maintenance Fund provision: ` +
            `<strong>$${recommendedProvision.toLocaleString()}/yr</strong> ` +
            `(${years}-year capital replacement total $${totalCost.toLocaleString()}, ` +
            `averaging $${Math.round(totalCost / years).toLocaleString()}/yr).`;
    }

    renderFundChart(years);
}

// Fund cash-flow: flat annual provision vs lumpy expenditure vs running balance.
function renderFundChart(years) {
    const ctx = document.getElementById('fundChart');
    if (!ctx || typeof Chart === 'undefined') return;

    const exp = expenditureSeries(years);
    const labels = [], expenditure = [], balance = [], provision = [];
    let bal = 0;
    for (let y = 1; y <= years; y++) {
        bal += recommendedProvision - exp[y];
        labels.push('Yr ' + y);
        expenditure.push(exp[y]);
        balance.push(bal);
        provision.push(recommendedProvision);
    }

    if (fundChartInstance) fundChartInstance.destroy();
    fundChartInstance = new Chart(ctx, {
        data: {
            labels: labels,
            datasets: [
                { type: 'bar', label: 'Maintenance expenditure', data: expenditure,
                  backgroundColor: '#ff9800', order: 3 },
                { type: 'line', label: 'Annual provision', data: provision,
                  borderColor: '#ff6600', borderDash: [6, 4], borderWidth: 2,
                  pointRadius: 0, fill: false, order: 1 },
                { type: 'line', label: 'Accumulated fund balance', data: balance,
                  borderColor: '#1f3a4d', borderWidth: 2.5, pointRadius: 0,
                  tension: 0.15, fill: false, order: 2 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            scales: {
                y: {
                    beginAtZero: false,
                    ticks: { callback: v => '$' + (v / 1000).toFixed(0) + 'k' },
                    title: { display: true, text: 'Dollars' }
                },
                x: { title: { display: true, text: 'Year of plan' } }
            },
            plugins: {
                legend: { position: 'bottom' },
                tooltip: {
                    callbacks: {
                        label: c => `${c.dataset.label}: $${Math.round(c.parsed.y).toLocaleString()}`
                    }
                }
            }
        }
    });
}

// Construction methodology comparison data (indicative 50-yr cost of ownership)
const methodologyData = {
    20: { simplicity: 2100000, precast: 2380000, clt: 2550000 },
    35: { simplicity: 2450000, precast: 2820000, clt: 3050000 },
    50: { simplicity: 2800000, precast: 3200000, clt: 3500000 }
};

function updateComparison() {
    const period = parseInt(document.getElementById('comparisonPeriod').value);
    document.getElementById('comparisonYears').textContent = period;

    const data = methodologyData[period];
    document.getElementById('simplicityCost').textContent = '$' + (data.simplicity / 1000000).toFixed(1) + 'M';
    document.getElementById('precastCost').textContent = '$' + (data.precast / 1000000).toFixed(1) + 'M';
    document.getElementById('cltCost').textContent = '$' + (data.clt / 1000000).toFixed(1) + 'M';

    if (comparisonChartInstance) comparisonChartInstance.destroy();
    const ctx = document.getElementById('comparisonChart');

    const initialCostRatio = { simplicity: 0.65, precast: 0.70, clt: 0.72 };
    const maintenanceRatio = { simplicity: 0.20, precast: 0.18, clt: 0.16 };
    const operationalRatio = { simplicity: 0.15, precast: 0.12, clt: 0.12 };

    comparisonChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Simplicity In-Situ', 'Precast Concrete', 'CLT'],
            datasets: [
                { label: 'Initial Construction',
                  data: [data.simplicity * initialCostRatio.simplicity, data.precast * initialCostRatio.precast, data.clt * initialCostRatio.clt],
                  backgroundColor: '#ff6600' },
                { label: 'Maintenance',
                  data: [data.simplicity * maintenanceRatio.simplicity, data.precast * maintenanceRatio.precast, data.clt * maintenanceRatio.clt],
                  backgroundColor: '#ff9800' },
                { label: 'Operational',
                  data: [data.simplicity * operationalRatio.simplicity, data.precast * operationalRatio.precast, data.clt * operationalRatio.clt],
                  backgroundColor: '#ffcc00' }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { stacked: true },
                y: {
                    stacked: true, beginAtZero: true,
                    ticks: { callback: value => '$' + (value / 1000000).toFixed(1) + 'M' },
                    title: { display: true, text: 'Total Cost Over ' + period + ' Years' }
                }
            },
            plugins: {
                tooltip: { callbacks: { label: c => (c.dataset.label || '') + ': $' + (c.parsed.y / 1000000).toFixed(2) + 'M' } },
                legend: { position: 'bottom' }
            }
        }
    });
}

let comparisonChartInstance = null;

document.addEventListener('DOMContentLoaded', function () {
    updateSchedule();
    updateComparison();
});
