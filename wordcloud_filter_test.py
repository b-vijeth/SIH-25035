"""
Test specific wordcloud filtering in SIH to identify the exact issue
"""
import pandas as pd
import sys
sys.path.append('.')

# Create test data similar to what's uploaded
test_data = {
    'comment': [
        "This is an excellent policy framework that will benefit everyone",
        "The policy shows great promise for future development", 
        "The framework lacks clarity in several key areas and may create compliance challenges",
        "This policy will significantly improve current practices",
        "I have concerns about the implementation timeline"
    ],
    'stakeholder_type': ['Individual', 'Business', 'Government', 'Individual', 'Business']
}

df = pd.DataFrame(test_data)

# Apply sentiment analysis
from dashboard.components.file_upload import apply_advanced_sentiment_analysis
df_analyzed = apply_advanced_sentiment_analysis(df)

print("🎯 WORDCLOUD FILTERING TEST")
print("=" * 50)

print("Data after analysis:")
print(df_analyzed[['comment', 'sentiment']].to_string())

# Test the filtering logic from render_wordcloud_enhanced
text_column = 'comment'
sentiment_filter = 'negative'

print(f"\nTesting filtering for: {sentiment_filter}")
print(f"Using text column: {text_column}")

# Test the exact filtering logic from SIH main.py
if 'sentiment' in df_analyzed.columns:
    print("✅ Sentiment column found in data")
    sentiment_series = df_analyzed['sentiment'].fillna('').astype(str).str.strip().str.lower()
    print(f"Sentiment series: {sentiment_series.tolist()}")
    
    mask = sentiment_series == sentiment_filter.lower()
    print(f"Mask for '{sentiment_filter}': {mask.tolist()}")
    
    filtered_data = df_analyzed[mask]
    print(f"Filtered data shape: {filtered_data.shape}")
    
    if len(filtered_data) > 0:
        filtered_text = ' '.join(filtered_data[text_column].astype(str))
        print(f"Filtered text: {filtered_text}")
        print("✅ Filtering appears to work correctly")
    else:
        print("❌ No data found after filtering!")
        
    # Test all sentiment types
    print("\n🧪 Testing all sentiment filters:")
    for sentiment in ['positive', 'negative', 'neutral']:
        mask = sentiment_series == sentiment.lower()
        filtered_count = mask.sum()
        print(f"{sentiment}: {filtered_count} comments")
        
else:
    print("❌ No sentiment column found!")

# Check if there are any data type or structure issues
print(f"\nData types:")
print(df_analyzed.dtypes)

print(f"\nSentiment values:")
print(df_analyzed['sentiment'].unique())

print(f"\nAny NaN values in sentiment?")
print(df_analyzed['sentiment'].isna().sum())