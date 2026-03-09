# 🍫 Nutella Extraction Pipeline

> **This is a demo. It contains no confidential data/IP.**

## Open Food Facts MongoDB Dump → Clean Analytics Dataset

This pipeline extracts Nutella spread products from a 68GB Open Food Facts MongoDB BSON dump and creates clean, analytics-ready datasets (CSV + Parquet).

---

## 📋 Overview

**Input:** `openfoodfacts-mongodbdump` (68GB BSON file)  
**Output:** 
- `nutella_raw.parquet` - All extracted records with original fields
- `nutella_clean.parquet` - Normalized, deduplicated dataset
- `nutella_clean.csv` - Same as clean parquet, CSV format
- Supporting files: samples, stats, column metadata

**Key Features:**
- ✅ Memory-efficient streaming (no need to load 68GB into RAM)
- ✅ No MongoDB installation required (direct BSON parsing)
- ✅ Smart filtering (excludes Nutella biscuits, cookies, Nutella & Go, etc.)
- ✅ Comprehensive data quality checks
- ✅ Flattened nutriment fields for easy analysis

---

## 🚀 Quick Start

### Prerequisites

1. **Python 3.10+** (you have 3.12 ✓)
2. **Required packages:**
   ```powershell
   pip install -r requirements.txt
   ```

### Option 1: Run Complete Pipeline (Recommended)

```powershell
python run_pipeline.py
```

This runs all 3 steps automatically:
1. Inspect dump structure
2. Extract Nutella products
3. Clean and export datasets

**Estimated time:** 2-4 hours (depends on disk speed)

### Option 2: Run Steps Individually

```powershell
# Step 1: Inspect dump (quick, ~1-2 minutes)
python 01_inspect_dump.py

# Step 2: Extract Nutella products (slow, ~2-3 hours)
python 02_extract_nutella.py

# Step 3: Clean and export (fast, ~1-5 minutes)
python 03_clean_and_export.py
```

---

## 📁 Pipeline Steps Explained

### Step 1: `01_inspect_dump.py` - Inspect Dump Structure

**Purpose:** Understand the BSON dump schema and verify Nutella products exist

**What it does:**
- Reads first 100 documents from the 68GB dump
- Identifies all available fields and their frequency
- Searches for Nutella mentions in brands/product names
- Saves sample documents to `sample_docs.json`

**Output:**
- Console report with field statistics
- `sample_docs.json` - First 3 documents for schema review

**Runtime:** ~1-2 minutes

---

### Step 2: `02_extract_nutella.py` - Extract Nutella Products

**Purpose:** Stream through entire dump and extract matching records

**What it does:**
- Processes all ~3 million documents in the dump
- Applies smart filtering logic:
  - ✅ **Include:** Products with "nutella" in name/brand
  - ✅ **Include:** Spreads, hazelnut creams, jars
  - ❌ **Exclude:** Biscuits, cookies, B-ready, Nutella & Go, ice cream, etc.
- Writes matching records to `nutella_raw.jsonl` (JSON Lines format)
- Shows progress bar with real-time statistics

**Filtering Heuristics:**

```python
# EXCLUDED patterns (we don't want these):
- biscuit, cookie, wafer
- b-ready, b ready
- & go, and go, snack
- ice cream, gelato
- croissant, pancake, muffin, cake
- donut, bar, stick
- ferrero rocher, kinder

# INCLUDED patterns (strong signals for spread):
- spread, hazelnut, cocoa
- jar, pot
- pâte à tartiner (French)
- crema, creme (Italian/Spanish)
- aufstrich (German)
```

**Output:**
- `nutella_raw.jsonl` - All extracted records (JSON Lines)
- `extraction_stats.json` - Statistics summary

**Runtime:** ~2-3 hours (processes 68GB sequentially)

---

### Step 3: `03_clean_and_export.py` - Clean and Export

**Purpose:** Normalize data and create analytics-ready datasets

**What it does:**
- Loads `nutella_raw.jsonl`
- Extracts and normalizes key fields:
  - Product info: code, name, brands, countries
  - Ingredients: text, tags, allergens, traces
  - Nutrition: flattens nutriments (sugars_100g, fat_100g, etc.)
  - Quality scores: nutriscore, nova_group, ecoscore
  - Metadata: timestamps, languages, categories
- Removes duplicate barcodes (keeps most recent)
- Converts timestamps to readable dates
- Generates data quality report
- Exports to Parquet and CSV

**Output:**
- `nutella_raw.parquet` - All fields, raw
- `nutella_clean.parquet` - Normalized, deduplicated
- `nutella_clean.csv` - Same as clean parquet, CSV format
- `column_info.csv` - Column metadata (null counts, dtypes)
- `nutella_sample.csv` - First 20 records for quick review

**Runtime:** ~1-5 minutes

---

## 📊 Output Files

| File | Description | Format | Size (est.) |
|------|-------------|--------|-------------|
| `nutella_raw.jsonl` | Intermediate extraction | JSON Lines | 5-20 MB |
| `nutella_raw.parquet` | All fields, raw | Parquet | 2-10 MB |
| `nutella_clean.parquet` | **Main output** | Parquet | 1-5 MB |
| `nutella_clean.csv` | **Main output** | CSV | 2-8 MB |
| `nutella_sample.csv` | First 20 records | CSV | <100 KB |
| `column_info.csv` | Column metadata | CSV | <10 KB |
| `sample_docs.json` | Schema samples | JSON | <100 KB |
| `extraction_stats.json` | Pipeline stats | JSON | <1 KB |

---

## 🔍 Clean Dataset Schema

The `nutella_clean.parquet` / `nutella_clean.csv` files contain:

### Core Fields
- `code` - Barcode/GTIN
- `product_name` - Product name (original language)
- `product_name_en` - Product name (English)
- `brands` - Brand names
- `countries` - Countries where sold
- `countries_tags` - Country tags
- `lang` - Primary language

### Ingredients & Allergens
- `ingredients_text` - Full ingredients list
- `ingredients_text_en` - Ingredients (English)
- `ingredients_tags` - Ingredient tags
- `ingredients_analysis_tags` - Analysis tags (vegan, palm oil, etc.)
- `allergens` - Allergen text
- `allergens_tags` - Allergen tags
- `traces` - Trace allergens
- `traces_tags` - Trace tags

### Nutrition (per 100g)
- `nutriments_energy_100g` - Energy (kJ)
- `nutriments_energy-kcal_100g` - Energy (kcal)
- `nutriments_fat_100g` - Fat
- `nutriments_saturated-fat_100g` - Saturated fat
- `nutriments_carbohydrates_100g` - Carbohydrates
- `nutriments_sugars_100g` - Sugars
- `nutriments_fiber_100g` - Fiber
- `nutriments_proteins_100g` - Proteins
- `nutriments_salt_100g` - Salt
- `nutriments_sodium_100g` - Sodium

### Quality Scores
- `nutriscore_grade` - Nutri-Score (A-E)
- `nova_group` - NOVA group (1-4)
- `ecoscore_grade` - Eco-Score (A-E)

### Categories & Labels
- `categories` - Product categories
- `categories_tags` - Category tags
- `labels` - Labels (organic, fair trade, etc.)
- `labels_tags` - Label tags

### Metadata
- `last_modified_t` - Last modified timestamp
- `last_modified_t_date` - Last modified date (readable)
- `created_t` - Created timestamp
- `created_t_date` - Created date (readable)
- `_extraction_reason` - Why this record was extracted

---

## 🛠️ Troubleshooting

### Issue: "ModuleNotFoundError: No module named 'bson'"

**Solution:**
```powershell
pip install -r requirements.txt
```

### Issue: "MemoryError" during processing

**Solution:** The scripts are designed for streaming, but if you still hit memory issues:
1. Close other applications
2. Reduce `CHUNK_SIZE` in `02_extract_nutella.py` (default: 1000 → try 100)

### Issue: Pipeline is very slow

**Expected:** Step 2 takes 2-3 hours to process 68GB
- Progress bar shows current speed
- Typical: 5-10 MB/s on HDD, 20-50 MB/s on SSD

**To speed up:**
- Run on SSD instead of HDD
- Close other disk-intensive applications

### Issue: No Nutella products found

**Check:**
1. Run `01_inspect_dump.py` first to verify dump structure
2. Review `sample_docs.json` to see field names
3. Adjust search logic in `02_extract_nutella.py` if needed

---

## 📈 Expected Results

Based on Open Food Facts data (as of 2026):
- **Total documents in dump:** ~3,000,000
- **Nutella products found:** 100-500
- **After filtering (spreads only):** 50-200
- **Final clean dataset:** 50-200 unique products

---

## 🔧 Customization

### Change Extraction Criteria

Edit `02_extract_nutella.py`, function `is_nutella_spread()`:

```python
# Add more exclusions
exclusions = [
    r'biscuit', r'cookie',
    r'your_pattern_here'  # Add your pattern
]

# Add more inclusions
inclusions = [
    r'spread', r'hazelnut',
    r'your_pattern_here'  # Add your pattern
]
```

### Extract Different Fields

Edit `03_clean_and_export.py`, modify `CORE_FIELDS` list:

```python
CORE_FIELDS = [
    'code',
    'product_name',
    'your_field_here',  # Add any field from sample_docs.json
]
```

### Change Output Format

In `03_clean_and_export.py`:

```python
# Save as Excel instead of CSV
df_clean.to_excel('nutella_clean.xlsx', index=False)

# Save as JSON
df_clean.to_json('nutella_clean.json', orient='records', indent=2)
```

---

## 📚 Alternative Approach: MongoDB Restoration

If you want to restore the dump to MongoDB (not required for this pipeline):

### Prerequisites
1. Install MongoDB Community Server
2. Install MongoDB Database Tools

### Commands

```powershell
# If dump is a directory (not your case):
mongorestore --db openfoodfacts --dir path\to\dump

# If dump is a single BSON file (your case):
# First, you'd need to identify the collection name from inspection
# Then restore with:
mongorestore --db openfoodfacts --collection products path\to\dump\file.bson

# Query with MongoDB
mongosh
use openfoodfacts
db.products.find({
  $or: [
    { brands: /nutella/i },
    { product_name: /nutella/i }
  ]
}).limit(10)
```

**Note:** This pipeline uses **Path B** (direct BSON parsing) because it's simpler and doesn't require MongoDB installation.

---

## 🎯 Next Steps After Extraction

Once you have `nutella_clean.parquet`:

### Load in Python
```python
import pandas as pd

df = pd.read_parquet('nutella_clean.parquet')

# Basic analysis
print(df.info())
print(df['brands'].value_counts())
print(df['nutriscore_grade'].value_counts())
print(df['nutriments_sugars_100g'].describe())
```

### Load in R
```r
library(arrow)

df <- read_parquet('nutella_clean.parquet')
summary(df)
```

### Load in Excel
Open `nutella_clean.csv` directly in Excel

---

## 📞 Support

If you encounter issues:
1. Check `sample_docs.json` to understand data structure
2. Review console output for error messages
3. Check `extraction_stats.json` for pipeline statistics
4. Review `nutella_sample.csv` to verify output quality

---

## 📄 License

This pipeline is for data extraction and analysis. The Open Food Facts data is licensed under ODbL (Open Database License).

---

**Happy analyzing! 🍫📊**
