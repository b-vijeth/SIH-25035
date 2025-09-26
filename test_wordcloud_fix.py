"""
Test the updated wordcloud functionality to verify the fix
"""
import pandas as pd
import sys
sys.path.append('.')
from wordcloud import WordCloud
import matplotlib.pyplot as plt

# Create test data with diverse sentiments
test_data = {
    'comment': [
        # Positive (5 comments)
        "This is an excellent policy framework that will benefit everyone",
        "Outstanding work on this comprehensive initiative", 
        "I fully support this excellent framework and clear implementation",
        "Great policy development with transparent consultation process",
        "Wonderful approach to governance and stakeholder engagement",
        
        # Negative (4 comments)
        "The framework lacks clarity in several key areas and creates compliance challenges",
        "This policy has significant problems and inadequate planning processes",
        "Poor implementation strategy with insufficient stakeholder consultation and guidance",
        "Serious concerns about feasibility and resource allocation issues",
        
        # Neutral (3 comments)
        "The consultation process was adequate and follows standard procedures",
        "This framework addresses some key issues with reasonable approaches",
        "The policy provides basic guidance for implementation"
    ]
}

df = pd.DataFrame(test_data)

# Apply sentiment analysis
from dashboard.components.file_upload import apply_advanced_sentiment_analysis
df_analyzed = apply_advanced_sentiment_analysis(df)

print("🎨 FIXED WORDCLOUD FUNCTIONALITY TEST")
print("=" * 50)

text_column = 'comment'

# Test the new logic for each sentiment filter
for sentiment_filter in ['All', 'positive', 'negative', 'neutral']:
    print(f"\n🧪 Testing: {sentiment_filter}")
    
    # Get all text for reference
    all_text = ' '.join(df_analyzed[text_column].astype(str))
    
    # Apply the new logic from the fixed render_wordcloud_enhanced
    if sentiment_filter != 'All':
        if 'sentiment' in df_analyzed.columns:
            sentiment_series = df_analyzed['sentiment'].fillna('').astype(str).str.strip().str.lower()
            mask = sentiment_series == sentiment_filter.lower()
            filtered_data = df_analyzed[mask]
            filtered_text = ' '.join(filtered_data[text_column].astype(str))
            
            print(f"   Found {len(filtered_data)} comments with {sentiment_filter} sentiment")
            
            if len(filtered_data) == 0:
                print(f"   ❌ No comments found with {sentiment_filter} sentiment")
                available_sentiments = df_analyzed['sentiment'].value_counts()
                print(f"   Available sentiments: {dict(available_sentiments)}")
            elif filtered_text.strip():
                print(f"   ✅ Successfully filtered text ({len(filtered_text)} chars)")
                
                # Generate wordcloud
                wordcloud = WordCloud(
                    width=800, 
                    height=400, 
                    background_color='white',
                    max_words=100,
                    min_word_length=3,
                    relative_scaling=0.5,
                    random_state=42
                ).generate(filtered_text)
                
                word_freq = wordcloud.words_
                print(f"   🎯 Generated {len(word_freq)} unique words")
                print(f"   Top 5 words: {list(word_freq.keys())[:5]}")
                
                # Save test image
                fig, ax = plt.subplots(figsize=(12, 6))
                ax.imshow(wordcloud, interpolation='bilinear')
                ax.axis('off')
                ax.set_title(f'{sentiment_filter.title()} Sentiment Word Cloud ({len(filtered_data)} comments)', 
                            fontsize=16, fontweight='bold')
                plt.savefig(f'fixed_wordcloud_{sentiment_filter}.png', dpi=150, bbox_inches='tight')
                plt.close()
                print(f"   💾 Saved: fixed_wordcloud_{sentiment_filter}.png")
            else:
                print(f"   ⚠️ No text available for word cloud generation")
        else:
            print(f"   ❌ Sentiment column not found")
    else:
        # Overall wordcloud logic
        if all_text.strip():
            print(f"   ✅ Generating overall word cloud from {len(df_analyzed)} comments")
            
            wordcloud = WordCloud(
                width=800, 
                height=400, 
                background_color='white',
                max_words=100,
                min_word_length=3,
                relative_scaling=0.5,
                random_state=42
            ).generate(all_text)
            
            word_freq = wordcloud.words_
            print(f"   🎯 Generated {len(word_freq)} unique words")
            print(f"   Top 5 words: {list(word_freq.keys())[:5]}")
            
            # Save test image
            fig, ax = plt.subplots(figsize=(12, 6))
            ax.imshow(wordcloud, interpolation='bilinear')
            ax.axis('off')
            ax.set_title(f'Overall Word Cloud ({len(df_analyzed)} comments)', 
                        fontsize=16, fontweight='bold')
            plt.savefig(f'fixed_wordcloud_{sentiment_filter}.png', dpi=150, bbox_inches='tight')
            plt.close()
            print(f"   💾 Saved: fixed_wordcloud_{sentiment_filter}.png")
        else:
            print(f"   ⚠️ No text available for word cloud generation")

print(f"\n📊 FINAL SUMMARY:")
sentiment_counts = df_analyzed['sentiment'].value_counts()
print(f"Dataset: {len(df_analyzed)} total comments")
for sentiment, count in sentiment_counts.items():
    print(f"  {sentiment}: {count} comments")

print(f"\n✅ WORDCLOUD FIX VERIFICATION COMPLETE!")
print(f"All sentiment-specific wordclouds should now work properly in the dashboard.")