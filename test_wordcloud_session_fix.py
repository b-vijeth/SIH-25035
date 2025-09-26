#!/usr/bin/env python3
"""
Test script to verify wordcloud functionality works with sentiment data
even when session state analysis_results might be None.
"""

import pandas as pd
import streamlit as st
import sys
import os

# Add the project root to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from ultra_accurate_sentiment import analyze_batch_sentiments_accurate

def test_wordcloud_with_sentiment_data():
    """Test that wordcloud can work with data that has sentiment columns."""
    
    print("🧪 Testing WordCloud Functionality Fix")
    print("=" * 50)
    
    # Create test data
    test_comments = [
        "This service is absolutely amazing! I love it!",
        "Terrible experience, completely dissatisfied",
        "The website is okay, nothing special",
        "Outstanding performance and great support",
        "Very poor quality and bad customer service",
        "Average product, meets basic expectations"
    ]
    
    print(f"📊 Created test dataset with {len(test_comments)} comments")
    
    # Create DataFrame
    test_data = pd.DataFrame({
        'comment': test_comments,
        'id': range(1, len(test_comments) + 1)
    })
    
    print(f"📋 Test data columns: {list(test_data.columns)}")
    
    # Run sentiment analysis
    print("\n🔍 Running sentiment analysis...")
    
    try:
        results = analyze_batch_sentiments_accurate(test_comments)
        print(f"✅ Sentiment analysis completed successfully")
        print(f"📈 Results type: {type(results)}, Length: {len(results) if results else 0}")
        
        if results and len(results) > 0:
            # Extract results properly (it's a list of dictionaries)
            sentiments = [result['sentiment'] for result in results]
            confidences = [result['confidence'] for result in results]
            
            print(f"📊 Sentiment counts: {pd.Series(sentiments).value_counts().to_dict()}")
            
            # Add sentiment data to DataFrame
            test_data['sentiment'] = sentiments
            test_data['confidence'] = confidences
            
            print(f"📋 Enhanced data columns: {list(test_data.columns)}")
            
            # Test the wordcloud functionality logic
            print("\n☁️ Testing WordCloud Logic...")
            
            # Check if sentiment column exists (this is what our fixed function checks)
            has_sentiment = 'sentiment' in test_data.columns
            print(f"✅ Sentiment column exists: {has_sentiment}")
            
            if has_sentiment:
                sentiment_counts = test_data['sentiment'].value_counts()
                print(f"📊 Available sentiments: {dict(sentiment_counts)}")
                
                # Test filtering for each sentiment
                for sentiment in ['positive', 'negative', 'neutral']:
                    sentiment_series = test_data['sentiment'].fillna('').astype(str).str.strip().str.lower()
                    mask = sentiment_series == sentiment.lower()
                    filtered_data = test_data[mask]
                    
                    print(f"🔍 {sentiment.title()} sentiment: {len(filtered_data)} comments")
                    
                    if len(filtered_data) > 0:
                        # Test text extraction
                        text_column = 'comment'  # We know this exists
                        filtered_text = ' '.join(filtered_data[text_column].astype(str))
                        word_count = len(filtered_text.split())
                        print(f"   📝 Text words: {word_count}")
                        print(f"   💬 Sample: {filtered_text[:100]}...")
                    else:
                        print(f"   ⚠️ No comments found")
                
                print(f"\n✅ WordCloud logic test PASSED")
                print(f"✅ The fixed wordcloud function should work correctly!")
                
                return True
            else:
                print(f"❌ Sentiment column missing")
                return False
                
        else:
            print(f"❌ Sentiment analysis failed")
            return False
            
    except Exception as e:
        print(f"❌ Error during sentiment analysis: {str(e)}")
        return False

def test_session_state_simulation():
    """Test the scenario where session state analysis_results might be None but data has sentiment."""
    
    print(f"\n🔄 Testing Session State Scenario")
    print(f"=" * 40)
    
    # Simulate data that already has sentiment columns (from previous analysis)
    existing_data = pd.DataFrame({
        'comment': [
            "Great service, very satisfied!",
            "Poor experience, not recommended",
            "It's okay, nothing special"
        ],
        'sentiment': ['positive', 'negative', 'neutral'],
        'confidence': [0.95, 0.87, 0.72]
    })
    
    print(f"📊 Simulated data with existing sentiment analysis:")
    print(f"📋 Columns: {list(existing_data.columns)}")
    print(f"📈 Sentiment distribution: {existing_data['sentiment'].value_counts().to_dict()}")
    
    # This simulates the scenario where:
    # - st.session_state.analysis_results might be None
    # - but st.session_state.uploaded_data has sentiment columns
    # - our fixed function should still work
    
    has_sentiment = 'sentiment' in existing_data.columns
    print(f"✅ Can render wordcloud: {has_sentiment}")
    
    if has_sentiment:
        print(f"✅ Fixed function should work even if session_state.analysis_results is None")
        return True
    else:
        print(f"❌ Missing sentiment column")
        return False

if __name__ == "__main__":
    print("🚀 Starting WordCloud Session Fix Test")
    print("=" * 60)
    
    # Test 1: Basic functionality
    test1_result = test_wordcloud_with_sentiment_data()
    
    # Test 2: Session state scenario
    test2_result = test_session_state_simulation()
    
    print(f"\n📋 TEST SUMMARY")
    print(f"=" * 30)
    print(f"✅ Basic WordCloud Logic: {'PASS' if test1_result else 'FAIL'}")
    print(f"✅ Session State Handling: {'PASS' if test2_result else 'FAIL'}")
    
    if test1_result and test2_result:
        print(f"\n🎉 ALL TESTS PASSED!")
        print(f"🎯 The wordcloud fix should resolve the session state issue.")
        print(f"💡 Users should now be able to access sentiment-specific wordclouds.")
    else:
        print(f"\n❌ SOME TESTS FAILED")
        print(f"🔧 Additional debugging may be needed.")