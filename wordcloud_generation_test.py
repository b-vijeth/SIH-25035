"""
Test WordCloud generation with filtered data to identify display issues
"""
import pandas as pd
import sys
sys.path.append('.')
from wordcloud import WordCloud
import matplotlib.pyplot as plt

# Create comprehensive test data
test_data = {
    'comment': [
        # Positive comments
        "This is an excellent policy framework that will benefit everyone",
        "The policy shows great promise for future development",
        "Outstanding work on this comprehensive initiative",
        "I fully support this excellent framework",
        "Great implementation strategy and clear guidelines",
        
        # Negative comments  
        "The framework lacks clarity in several key areas and may create compliance challenges",
        "This policy has significant problems and implementation issues",
        "I have serious concerns about the timeline and feasibility",
        "Poor planning and inadequate consultation process",
        
        # Neutral comments
        "The consultation process was thorough and inclusive",
        "This framework addresses some key issues effectively",
        "The policy provides adequate guidance for basic implementation"
    ]
}

df = pd.DataFrame(test_data)

# Apply sentiment analysis
from dashboard.components.file_upload import apply_advanced_sentiment_analysis
df_analyzed = apply_advanced_sentiment_analysis(df)

print("🎨 WORDCLOUD GENERATION TEST")
print("=" * 50)

# Test WordCloud generation for each sentiment
text_column = 'comment'

for sentiment_filter in ['All', 'positive', 'negative', 'neutral']:
    print(f"\n🧪 Testing WordCloud for: {sentiment_filter}")
    
    if sentiment_filter != 'All':
        sentiment_series = df_analyzed['sentiment'].fillna('').astype(str).str.strip().str.lower()
        mask = sentiment_series == sentiment_filter.lower()
        filtered_data = df_analyzed[mask]
        filtered_text = ' '.join(filtered_data[text_column].astype(str))
        filter_count = len(filtered_data)
    else:
        filtered_data = df_analyzed
        filtered_text = ' '.join(df_analyzed[text_column].astype(str))
        filter_count = len(df_analyzed)
    
    print(f"  Comments found: {filter_count}")
    print(f"  Text length: {len(filtered_text)} characters")
    print(f"  First 100 chars: {filtered_text[:100]}...")
    
    if filtered_text.strip():
        try:
            # Test WordCloud generation
            wordcloud = WordCloud(
                width=400, 
                height=300, 
                background_color='white',
                max_words=50,
                min_word_length=3
            ).generate(filtered_text)
            
            # Get word frequencies to check if anything was generated
            word_freq = wordcloud.words_
            
            if word_freq:
                print(f"  ✅ WordCloud generated successfully!")
                print(f"  Top 5 words: {list(word_freq.keys())[:5]}")
                
                # Save a test image
                plt.figure(figsize=(8, 4))
                plt.imshow(wordcloud, interpolation='bilinear')
                plt.axis('off')
                plt.title(f'{sentiment_filter.title()} Sentiment Word Cloud')
                plt.savefig(f'test_wordcloud_{sentiment_filter}.png', dpi=150, bbox_inches='tight')
                plt.close()
                print(f"  💾 Saved: test_wordcloud_{sentiment_filter}.png")
            else:
                print(f"  ⚠️ WordCloud generated but no words found!")
                
        except Exception as e:
            print(f"  ❌ WordCloud generation failed: {e}")
    else:
        print(f"  ❌ No text available for WordCloud generation")

print(f"\n📊 Summary:")
print(f"Total comments: {len(df_analyzed)}")
sentiment_counts = df_analyzed['sentiment'].value_counts()
for sentiment, count in sentiment_counts.items():
    print(f"{sentiment}: {count} comments")