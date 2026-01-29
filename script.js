// ============================================================================
// The Secret Life of Nutella - Interactive Visualizations
// Combined: Original + Enhanced Visualizations
// ============================================================================

// ============================================================================
// DATA LOADING - Enhanced Data from JSON/CSV Files
// ============================================================================

let webData = null;
let jitterData = null;
let allergenData = null;
let reformulationData = null;

// Load all data files
Promise.all([
    fetch('jsons/web_visualization_data.json').then(r => r.json()),
    fetch('jsons/sugar_jitter_data.json').then(r => r.json()),
    fetch('csvs/allergen_matrix.csv').then(r => r.text()),
    fetch('csvs/reformulation_timeline.csv').then(r => r.text())
]).then(([web, jitter, allergen, reformulation]) => {
    webData = web;
    jitterData = jitter;
    allergenData = parseCSV(allergen);
    reformulationData = parseCSV(reformulation);
    
    console.log('✅ All enhanced data loaded');
    initializeEnhancedVisualizations();
}).catch(error => {
    console.error('Error loading enhanced data:', error);
    console.log('⚠️ Continuing with static data only');
});

// CSV Parser
function parseCSV(csv) {
    const lines = csv.trim().split('\n');
    const headers = lines[0].split(',');
    return lines.slice(1).map(line => {
        const values = line.split(',');
        const obj = {};
        headers.forEach((header, i) => {
            obj[header] = values[i];
        });
        return obj;
    });
}

// ============================================================================
// STATIC DATA - Original Analysis
// ============================================================================

const sugarData = {
    countries: ['Spain', 'France', 'Canada', 'United Kingdom', 'Germany', 'Australia', 'Belgium', 'United States'],
    values: [37.65, 41.99, 42.98, 49.89, 55.36, 55.58, 56.44, 57.54],
    products: [14, 240, 15, 24, 42, 7, 14, 88]
};

const ingredientData = {
    ingredients: ['Cocoa', 'Hazelnut', 'Sugar', 'Skim Milk Powder', 'Palm Oil', 'Vanillin'],
    countries: {
        'France': [74, 74, 69, 65, 54, 46],
        'United States': [67, 67, 57, 62, 71, 67],
        'Germany': [90, 50, 75, 55, 70, 70],
        'United Kingdom': [100, 100, 100, 100, 100, 100],
        'Belgium': [71, 86, 86, 79, 64, 64],
        'Canada': [70, 110, 80, 80, 70, 50],
        'Australia': [57, 71, 71, 71, 43, 0]
    }
};

const countryDetails = {
    'France': {
        products: 240,
        sugar: 41.99,
        allergens: 'milk, nuts, soybeans',
        unique: 'French-language labels, "lécithines [SOJA]"',
        nutriscore: 'E (where available)'
    },
    'United States': {
        products: 88,
        sugar: 57.54,
        allergens: 'milk, nuts, soybeans',
        unique: 'Vitamin fortification (riboflavin, niacin)',
        nutriscore: 'Not required'
    },
    'Germany': {
        products: 42,
        sugar: 55.36,
        allergens: 'milk, nuts, soybeans',
        unique: 'German-language labels, "Magermilchpulver"',
        nutriscore: 'Not required'
    },
    'United Kingdom': {
        products: 24,
        sugar: 49.89,
        allergens: 'milk, nuts, soybeans',
        unique: '"Suitable for vegetarians", gluten-free claims',
        nutriscore: 'Not required'
    },
    'Belgium': {
        products: 14,
        sugar: 56.44,
        allergens: 'milk, nuts, soybeans',
        unique: 'Bilingual labels (French/Dutch)',
        nutriscore: 'E'
    },
    'Canada': {
        products: 15,
        sugar: 42.98,
        allergens: 'milk, nuts',
        unique: 'Bilingual labels (English/French)',
        nutriscore: 'E'
    },
    'Australia': {
        products: 7,
        sugar: 55.58,
        allergens: 'milk, nuts, soybeans',
        unique: 'Sunflower lecithin, "vegetable oil"',
        nutriscore: 'E'
    },
    'Spain': {
        products: 14,
        sugar: 37.65,
        allergens: 'Limited data',
        unique: 'Spanish-language labels',
        nutriscore: 'Not available'
    }
};

// ============================================================================
// Sugar Chart
// ============================================================================

function createSugarChart() {
    const ctx = document.getElementById('sugar-chart');
    if (!ctx) return;

    // Create canvas
    const canvas = document.createElement('canvas');
    canvas.style.maxHeight = '400px';
    ctx.appendChild(canvas);

    // Color gradient based on sugar content
    const colors = sugarData.values.map(value => {
        const intensity = (value - 37) / (58 - 37); // Normalize to 0-1
        const r = Math.floor(139 + intensity * (216 - 139)); // From brown to orange
        const g = Math.floor(69 + intensity * (105 - 69));
        const b = Math.floor(19 + intensity * (30 - 19));
        return `rgb(${r}, ${g}, ${b})`;
    });

    new Chart(canvas, {
        type: 'bar',
        data: {
            labels: sugarData.countries,
            datasets: [{
                label: 'Sugar (g per 100g)',
                data: sugarData.values,
                backgroundColor: colors,
                borderColor: colors.map(c => c.replace('rgb', 'rgba').replace(')', ', 0.8)')),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const country = context.label;
                            const sugar = context.parsed.y;
                            const products = sugarData.products[context.dataIndex];
                            return [
                                `Sugar: ${sugar}g per 100g`,
                                `Products analyzed: ${products}`
                            ];
                        }
                    },
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 14, weight: 'bold' },
                    bodyFont: { size: 13 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 60,
                    title: {
                        display: true,
                        text: 'Sugar Content (g per 100g)',
                        font: { size: 14, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: { size: 12 }
                    }
                }
            },
            animation: {
                duration: 1500,
                easing: 'easeOutQuart'
            }
        }
    });
}

// ============================================================================
// Ingredient Chart
// ============================================================================

function createIngredientChart() {
    const ctx = document.getElementById('ingredient-chart');
    if (!ctx) return;

    const canvas = document.createElement('canvas');
    canvas.style.maxHeight = '500px';
    ctx.appendChild(canvas);

    const datasets = Object.keys(ingredientData.countries).map((country, index) => {
        const colors = [
            '#8B4513', '#D2691E', '#CD853F', '#DEB887', 
            '#F4A460', '#D2B48C', '#BC8F8F'
        ];
        return {
            label: country,
            data: ingredientData.countries[country],
            backgroundColor: colors[index % colors.length] + '80',
            borderColor: colors[index % colors.length],
            borderWidth: 2
        };
    });

    const chart = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: ingredientData.ingredients,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${context.parsed.y}% of products`;
                        }
                    },
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 120,
                    title: {
                        display: true,
                        text: 'Percentage of Products',
                        font: { size: 14, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            onClick: (event, elements) => {
                if (elements.length > 0) {
                    const index = elements[0].index;
                    const ingredient = ingredientData.ingredients[index];
                    showIngredientDetails(ingredient);
                }
            },
            animation: {
                duration: 1500,
                easing: 'easeOutQuart'
            }
        }
    });
}

function showIngredientDetails(ingredient) {
    const detailsDiv = document.getElementById('ingredient-details');
    if (!detailsDiv) return;

    const details = {
        'Cocoa': {
            description: 'The chocolate base of Nutella. Appears in 67-100% of products across countries.',
            variations: 'Listed as "cocoa", "cacao", "kakao", "fat-reduced cocoa", or "cocoa powder" depending on country and language.',
            insight: 'Germany has the highest presence (90%), suggesting more complete ingredient disclosure.'
        },
        'Hazelnut': {
            description: 'The signature ingredient. Typically 13% by weight, though disclosure varies.',
            variations: 'Listed as "hazelnuts", "noisettes" (French), "Haselnüsse" (German), or "avellanas" (Spanish).',
            insight: 'Canada shows 110% presence—likely due to multiple listing formats in bilingual labels.'
        },
        'Sugar': {
            description: 'The most variable ingredient by quantity. Ranges from 37.7g to 57.5g per 100g.',
            variations: 'Listed as "sugar", "sucre" (French), "Zucker" (German), or "azúcar" (Spanish).',
            insight: 'US products contain 38% more sugar than French products—the most dramatic difference found.'
        },
        'Skim Milk Powder': {
            description: 'Provides creaminess and dairy flavor. Typically 8.7% by weight.',
            variations: 'Listed as "skim milk powder", "skimmed milk powder", "Magermilchpulver" (German), or "lait écrémé en poudre" (French).',
            insight: 'UK shows 100% presence, suggesting complete and consistent labeling.'
        },
        'Palm Oil': {
            description: 'The controversial ingredient. Provides smooth texture but raises sustainability concerns.',
            variations: 'Listed as "palm oil", "huile de palme" (French), "Palmöl" (German). Australia sometimes uses "vegetable oil" instead.',
            insight: 'Australia shows only 43% presence—possibly shifting to alternative oils due to consumer pressure.'
        },
        'Vanillin': {
            description: 'Synthetic vanilla flavoring. Cheaper than real vanilla extract.',
            variations: 'Listed as "vanillin" or "vanilline" (French).',
            insight: 'Australia shows 0% presence—may use "flavouring" as a generic term instead.'
        }
    };

    const info = details[ingredient] || {
        description: 'Select an ingredient to see details.',
        variations: '',
        insight: ''
    };

    detailsDiv.innerHTML = `
        <div class="ingredient-card fade-in">
            <h4>${ingredient}</h4>
            <p><strong>Description:</strong> ${info.description}</p>
            ${info.variations ? `<p><strong>Variations:</strong> ${info.variations}</p>` : ''}
            ${info.insight ? `<p><strong>Key Insight:</strong> ${info.insight}</p>` : ''}
        </div>
    `;
}

// ============================================================================
// Country Comparison
// ============================================================================

function createCountryComparison() {
    const container = document.getElementById('country-comparison');
    if (!container) return;

    const grid = document.createElement('div');
    grid.className = 'hypothesis-grid';

    Object.keys(countryDetails).forEach(country => {
        const details = countryDetails[country];
        const card = document.createElement('div');
        card.className = 'country-card';
        card.innerHTML = `
            <div class="country-name">${country}</div>
            <div class="country-stat">${details.sugar}g</div>
            <div class="country-detail">
                <strong>Products:</strong> ${details.products}<br>
                <strong>Allergens:</strong> ${details.allergens}<br>
                <strong>Unique:</strong> ${details.unique}<br>
                <strong>Nutri-Score:</strong> ${details.nutriscore}
            </div>
        `;
        
        card.addEventListener('mouseenter', () => {
            card.style.borderLeft = '4px solid #d84315';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.borderLeft = 'none';
        });
        
        grid.appendChild(card);
    });

    container.appendChild(grid);
}

// ============================================================================
// Scrollytelling: Lecithin Visualization
// ============================================================================

function setupScrollytelling() {
    const steps = document.querySelectorAll('.step');
    const viz = document.getElementById('lecithin-viz');
    
    if (!steps.length || !viz) return;

    const lecithinStates = [
        {
            title: 'Soy Lecithin Dominance',
            description: 'Most countries use soy lecithin',
            visual: `
                <div style="text-align: center; padding: 2rem;">
                    <div style="font-size: 4rem; margin-bottom: 1rem;">🌱</div>
                    <h3 style="font-family: 'Playfair Display', serif; margin-bottom: 1rem;">Soy Lecithin</h3>
                    <p style="font-size: 1.2rem; color: #666;">Used in 70-86% of products in EU countries</p>
                    <div style="margin-top: 2rem; display: flex; justify-content: center; gap: 1rem;">
                        <div style="padding: 0.5rem 1rem; background: #8B4513; color: white; border-radius: 4px;">France: 48%</div>
                        <div style="padding: 0.5rem 1rem; background: #8B4513; color: white; border-radius: 4px;">Belgium: 86%</div>
                        <div style="padding: 0.5rem 1rem; background: #8B4513; color: white; border-radius: 4px;">Germany: 70%</div>
                    </div>
                </div>
            `
        },
        {
            title: 'The Australian Exception',
            description: 'Australia uses sunflower lecithin',
            visual: `
                <div style="text-align: center; padding: 2rem;">
                    <div style="font-size: 4rem; margin-bottom: 1rem;">🌻</div>
                    <h3 style="font-family: 'Playfair Display', serif; margin-bottom: 1rem;">Sunflower Lecithin</h3>
                    <p style="font-size: 1.2rem; color: #666;">Emerging in Australian products</p>
                    <div style="margin-top: 2rem;">
                        <div style="padding: 1rem; background: #ff6f00; color: white; border-radius: 4px; display: inline-block;">
                            Australia: Unique ingredient
                        </div>
                    </div>
                </div>
            `
        },
        {
            title: 'Why the Difference?',
            description: 'Possible explanations',
            visual: `
                <div style="padding: 2rem;">
                    <h3 style="font-family: 'Playfair Display', serif; text-align: center; margin-bottom: 2rem;">Possible Reasons</h3>
                    <div style="display: grid; gap: 1rem;">
                        <div style="padding: 1rem; background: #f5f5f5; border-radius: 4px;">
                            <strong>GMO Concerns:</strong> Sunflower is non-GMO
                        </div>
                        <div style="padding: 1rem; background: #f5f5f5; border-radius: 4px;">
                            <strong>Allergen Considerations:</strong> Soy allergies
                        </div>
                        <div style="padding: 1rem; background: #f5f5f5; border-radius: 4px;">
                            <strong>Supply Chain:</strong> Local sourcing
                        </div>
                    </div>
                </div>
            `
        },
        {
            title: 'A Testing Ground',
            description: 'Australia as innovation hub',
            visual: `
                <div style="text-align: center; padding: 2rem;">
                    <div style="font-size: 4rem; margin-bottom: 1rem;">🔬</div>
                    <h3 style="font-family: 'Playfair Display', serif; margin-bottom: 1rem;">Testing Ground</h3>
                    <p style="font-size: 1.2rem; color: #666; line-height: 1.6;">
                        If sunflower lecithin succeeds in Australia,<br>
                        it could spread to other markets.<br><br>
                        <strong style="color: #d84315;">The future of Nutella may be sunflower.</strong>
                    </p>
                </div>
            `
        }
    ];

    // Intersection Observer for scroll detection
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const step = entry.target;
                const stepIndex = parseInt(step.dataset.step);
                
                // Remove active class from all steps
                steps.forEach(s => s.classList.remove('active'));
                
                // Add active class to current step
                step.classList.add('active');
                
                // Update visualization
                if (lecithinStates[stepIndex]) {
                    viz.innerHTML = lecithinStates[stepIndex].visual;
                }
            }
        });
    }, {
        threshold: 0.7
    });

    steps.forEach(step => observer.observe(step));
}

// ============================================================================
// Smooth Scroll
// ============================================================================

function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ============================================================================
// Fade-in on Scroll
// ============================================================================

function setupFadeInOnScroll() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, {
        threshold: 0.1
    });

    document.querySelectorAll('.story-section, .visualization-section').forEach(section => {
        observer.observe(section);
    });
}

// ============================================================================
// ENHANCED VISUALIZATIONS - From enhanced_script.js
// ============================================================================

// 1. INTERACTIVE JITTER PLOT - Sugar Content by Country
function createJitterPlot() {
    const container = document.getElementById('jitter-plot');
    if (!container) {
        console.warn('⚠️ Jitter plot container not found');
        return;
    }
    if (!jitterData) {
        console.warn('⚠️ Jitter data not loaded');
        return;
    }
    console.log('✓ Creating jitter plot with', jitterData.length, 'products');

    const margin = {top: 40, right: 40, bottom: 80, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = 500 - margin.top - margin.bottom;

    // Clear existing
    container.innerHTML = '';

    // Create SVG
    const svg = d3.select(container)
        .append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Get unique countries
    const countries = [...new Set(jitterData.map(d => d.country))];
    
    // Scales
    const xScale = d3.scaleBand()
        .domain(countries)
        .range([0, width])
        .padding(0.3);

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(jitterData, d => d.sugar) * 1.1])
        .range([height, 0]);

    // Color scale based on sugar content
    const colorScale = d3.scaleSequential()
        .domain([30, 60])
        .interpolator(d3.interpolateRgb('#4caf50', '#f44336'));

    // Add axes
    svg.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(xScale))
        .selectAll('text')
        .attr('transform', 'rotate(-45)')
        .style('text-anchor', 'end')
        .style('font-size', '12px');

    svg.append('g')
        .call(d3.axisLeft(yScale))
        .style('font-size', '12px');

    // Y-axis label
    svg.append('text')
        .attr('transform', 'rotate(-90)')
        .attr('y', -margin.left + 15)
        .attr('x', -height / 2)
        .attr('text-anchor', 'middle')
        .style('font-size', '14px')
        .style('font-weight', 'bold')
        .text('Sugar Content (g per 100g)');

    // Tooltip
    const tooltip = d3.select('body')
        .append('div')
        .attr('class', 'jitter-tooltip')
        .style('opacity', 0);

    // Add jittered points
    svg.selectAll('circle')
        .data(jitterData)
        .enter()
        .append('circle')
        .attr('cx', d => {
            const bandWidth = xScale.bandwidth();
            const jitter = (Math.random() - 0.5) * bandWidth * 0.8;
            return xScale(d.country) + bandWidth / 2 + jitter;
        })
        .attr('cy', d => yScale(d.sugar))
        .attr('r', 5)
        .attr('fill', d => colorScale(d.sugar))
        .attr('opacity', 0.7)
        .attr('stroke', '#fff')
        .attr('stroke-width', 1)
        .on('mouseover', function(event, d) {
            d3.select(this)
                .transition()
                .duration(200)
                .attr('r', 8)
                .attr('opacity', 1);

            tooltip.transition()
                .duration(200)
                .style('opacity', 1);
            
            tooltip.html(`
                <strong>${d.product_name || 'Nutella'}</strong><br>
                Country: ${d.country}<br>
                Sugar: ${d.sugar}g per 100g<br>
                Brand: ${d.brands || 'Ferrero'}<br>
                Added: ${d.created_date ? d.created_date.split(' ')[0] : 'Unknown'}
            `)
                .style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 28) + 'px');
        })
        .on('mouseout', function() {
            d3.select(this)
                .transition()
                .duration(200)
                .attr('r', 5)
                .attr('opacity', 0.7);

            tooltip.transition()
                .duration(500)
                .style('opacity', 0);
        });

    // Add title
    svg.append('text')
        .attr('x', width / 2)
        .attr('y', -20)
        .attr('text-anchor', 'middle')
        .style('font-size', '16px')
        .style('font-weight', 'bold')
        .text('Sugar Content Distribution by Country');
}

// 2. ALLERGEN HEATMAP - Country vs Allergen Matrix
function createAllergenHeatmap() {
    const container = document.getElementById('allergen-heatmap');
    if (!container) {
        console.warn('⚠️ Allergen heatmap container not found');
        return;
    }
    if (!allergenData) {
        console.warn('⚠️ Allergen data not loaded');
        return;
    }
    console.log('✓ Creating allergen heatmap with', allergenData.length, 'countries');

    const margin = {top: 60, right: 40, bottom: 40, left: 120};
    const cellSize = 80;
    
    const countries = allergenData.map(d => d.Country);
    const allergens = ['milk', 'nuts', 'soy', 'gluten', 'eggs', 'peanuts'];
    
    const width = allergens.length * cellSize + margin.left + margin.right;
    const height = countries.length * cellSize + margin.top + margin.bottom;

    // Clear existing
    container.innerHTML = '';

    // Create SVG
    const svg = d3.select(container)
        .append('svg')
        .attr('width', width)
        .attr('height', height)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Color scale
    const colorScale = d3.scaleLinear()
        .domain([0, 30, 70, 100])
        .range(['#4caf50', '#ffeb3b', '#ff9800', '#f44336']);

    // Create matrix data
    const matrixData = [];
    allergenData.forEach(row => {
        allergens.forEach(allergen => {
            const value = parseFloat(row[allergen]) || 0;
            matrixData.push({
                country: row.Country,
                allergen: allergen,
                value: value
            });
        });
    });

    // X scale (allergens)
    const xScale = d3.scaleBand()
        .domain(allergens)
        .range([0, allergens.length * cellSize])
        .padding(0.05);

    // Y scale (countries)
    const yScale = d3.scaleBand()
        .domain(countries)
        .range([0, countries.length * cellSize])
        .padding(0.05);

    // Add cells
    svg.selectAll('rect')
        .data(matrixData)
        .enter()
        .append('rect')
        .attr('x', d => xScale(d.allergen))
        .attr('y', d => yScale(d.country))
        .attr('width', xScale.bandwidth())
        .attr('height', yScale.bandwidth())
        .attr('fill', d => colorScale(d.value))
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .attr('rx', 4)
        .on('mouseover', function(event, d) {
            d3.select(this)
                .attr('stroke', '#000')
                .attr('stroke-width', 3);
        })
        .on('mouseout', function() {
            d3.select(this)
                .attr('stroke', '#fff')
                .attr('stroke-width', 2);
        });

    // Add text labels
    svg.selectAll('text.cell-label')
        .data(matrixData)
        .enter()
        .append('text')
        .attr('class', 'cell-label')
        .attr('x', d => xScale(d.allergen) + xScale.bandwidth() / 2)
        .attr('y', d => yScale(d.country) + yScale.bandwidth() / 2)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .style('font-size', '14px')
        .style('font-weight', 'bold')
        .style('fill', d => d.value > 50 ? '#fff' : '#000')
        .text(d => d.value.toFixed(0) + '%');

    // Add X axis labels
    svg.selectAll('text.x-label')
        .data(allergens)
        .enter()
        .append('text')
        .attr('class', 'x-label')
        .attr('x', d => xScale(d) + xScale.bandwidth() / 2)
        .attr('y', -10)
        .attr('text-anchor', 'middle')
        .style('font-size', '14px')
        .style('font-weight', 'bold')
        .style('text-transform', 'capitalize')
        .text(d => d);

    // Add Y axis labels
    svg.selectAll('text.y-label')
        .data(countries)
        .enter()
        .append('text')
        .attr('class', 'y-label')
        .attr('x', -10)
        .attr('y', d => yScale(d) + yScale.bandwidth() / 2)
        .attr('text-anchor', 'end')
        .attr('dominant-baseline', 'middle')
        .style('font-size', '14px')
        .style('font-weight', 'bold')
        .text(d => d);
}

// 3. REFORMULATION TIMELINE - Ingredient Changes Over Time
function createReformulationChart() {
    const container = document.getElementById('reformulation-chart');
    if (!container) {
        console.warn('⚠️ Reformulation chart container not found');
        return;
    }
    if (!reformulationData) {
        console.warn('⚠️ Reformulation data not loaded');
        return;
    }
    console.log('✓ Creating reformulation chart with', reformulationData.length, 'years');

    // Prepare data
    const data = reformulationData.map(d => ({
        year: parseInt(d.year),
        palm_oil: parseFloat(d.palm_oil_pct),
        sunflower: parseFloat(d.sunflower_lecithin_pct),
        vanillin: parseFloat(d.vanillin_pct)
    }));

    // Create canvas
    const canvas = document.createElement('canvas');
    canvas.style.maxHeight = '400px';
    container.appendChild(canvas);

    new Chart(canvas, {
        type: 'line',
        data: {
            labels: data.map(d => d.year),
            datasets: [
                {
                    label: 'Palm Oil',
                    data: data.map(d => d.palm_oil),
                    borderColor: '#d84315',
                    backgroundColor: 'rgba(216, 67, 21, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Sunflower Lecithin',
                    data: data.map(d => d.sunflower),
                    borderColor: '#ff9800',
                    backgroundColor: 'rgba(255, 152, 0, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Vanillin',
                    data: data.map(d => d.vanillin),
                    borderColor: '#8B4513',
                    backgroundColor: 'rgba(139, 69, 19, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        padding: 15,
                        font: { size: 13, weight: 'bold' }
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}%`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Percentage of Products',
                        font: { size: 14, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Year (Database Entry Date)',
                        font: { size: 14, weight: 'bold' }
                    },
                    grid: {
                        display: false
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

// Initialize Enhanced Visualizations
function initializeEnhancedVisualizations() {
    console.log('🍫 Initializing enhanced visualizations...');
    
    createJitterPlot();
    createAllergenHeatmap();
    createReformulationChart();
    
    console.log('✅ Enhanced visualizations initialized');
}

// ============================================================================
// Initialize All Visualizations
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🍫 The Secret Life of Nutella - Initializing...');
    
    // Create original visualizations
    createSugarChart();
    createIngredientChart();
    createCountryComparison();
    
    // Setup interactions
    setupScrollytelling();
    setupSmoothScroll();
    setupFadeInOnScroll();
    
    console.log('✅ All visualizations loaded');
});

// ============================================================================
// Resize Handler
// ============================================================================

let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Charts auto-resize with Chart.js responsive option
        if (jitterData) createJitterPlot();
        if (allergenData) createAllergenHeatmap();
        console.log('📐 Window resized, charts adjusted');
    }, 250);
});
