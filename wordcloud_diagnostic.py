"""
Diagnostic script to check wordcloud data structure and sentiment filtering
"""
import pandas as pd
import sys
sys.path.append('.')

# Load the test data
test_data = {
    'comment': [
        "This is an excellent policy framework that will benefit everyone",
        "The policy shows great promise for future development",
        "I fully support this initiative and its objectives",
        "This framework provides clear guidance for implementation",
        "Great work on developing this comprehensive policy",
        "I appreciate the thorough consultation process undertaken",
        "The framework lacks clarity in several key areas and may create compliance challenges for smaller organizations",  # ROW 7
        "This policy will significantly improve current practices",
        "The consultation process was thorough and inclusive",
        "I believe this framework addresses the key issues effectively"
    ],
    'stakeholder_type': ['Individual', 'Business', 'Government'] * 3 + ['Individual'],
    'submission_date': ['2024-01-0' + str(i+1) for i in range(10)]
}

df = pd.DataFrame(test_data)

# Apply sentiment analysis
from dashboard.components.file_upload import apply_advanced_sentiment_analysis
df_analyzed = apply_advanced_sentiment_analysis(df)

print("🔍 WORDCLOUD DIAGNOSTIC")
print("=" * 50)

print(f"DataFrame shape: {df_analyzed.shape}")
print(f"Columns: {list(df_analyzed.columns)}")

print("\nSentiment distribution:")
sentiment_counts = df_analyzed['sentiment'].value_counts()
print(sentiment_counts)

print("\nFirst 5 rows of analyzed data:")
for i in range(5):
    print(f"Row {i+1}: {df_analyzed.iloc[i]['comment'][:50]}... -> {df_analyzed.iloc[i]['sentiment']}")

print("\nRow 7 details:")
row_7 = df_analyzed.iloc[6]  # 0-indexed
print(f"Text: {row_7['comment']}")
print(f"Sentiment: {row_7['sentiment']}")
print(f"Confidence: {row_7['confidence']}")

print("\n🧪 Testing sentiment filtering:")
for sentiment_type in ['positive', 'negative', 'neutral']:
    sentiment_series = df_analyzed['sentiment'].fillna('').astype(str).str.strip().str.lower()
    mask = sentiment_series == sentiment_type.lower()
    filtered_data = df_analyzed[mask]
    print(f"{sentiment_type}: {len(filtered_data)} comments found")
    if len(filtered_data) > 0:
        print(f"  First example: {filtered_data.iloc[0]['comment'][:50]}...")
    else:
        print("  ❌ No comments found for this sentiment!")

print("\n🔍 Unique sentiment values in data:")
unique_sentiments = df_analyzed['sentiment'].fillna('').astype(str).str.strip().unique()
print(f"Unique sentiments: {unique_sentiments}")

print("\n🎯 Raw sentiment column values (first 10):")
for i in range(min(10, len(df_analyzed))):
    raw_sentiment = df_analyzed.iloc[i]['sentiment']
    print(f"Row {i+1}: '{raw_sentiment}' (type: {type(raw_sentiment)})")