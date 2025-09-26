#!/usr/bin/env python3
"""
Test script to validate that the indentation error in render_sentiment_charts_enhanced is fixed.
"""

import sys
import os
import ast

def check_syntax_errors(file_path):
    """Check if a Python file has syntax errors."""
    print(f"🔍 Checking syntax of: {file_path}")
    
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            source_code = file.read()
        
        # Try to parse the file
        ast.parse(source_code)
        print(f"✅ No syntax errors found in {file_path}")
        return True
        
    except SyntaxError as e:
        print(f"❌ Syntax error in {file_path}:")
        print(f"   Line {e.lineno}: {e.text.strip() if e.text else 'N/A'}")
        print(f"   Error: {e.msg}")
        return False
    except Exception as e:
        print(f"❌ Error reading {file_path}: {str(e)}")
        return False

def test_specific_function(file_path):
    """Test the specific function that had the indentation issue."""
    print(f"\n🎯 Testing render_sentiment_charts_enhanced function structure...")
    
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            content = file.read()
        
        # Check if the problematic pattern exists
        if "if not analysis_available:" in content and "date_columns = [col" in content:
            print(f"✅ Function structure looks correct")
            
            # Check for the specific indentation pattern that was problematic
            lines = content.split('\n')
            for i, line in enumerate(lines):
                if 'date_columns = [col' in line:
                    # Check if this line is properly indented inside an else block
                    if line.startswith('            date_columns'):  # 12 spaces = proper indentation
                        print(f"✅ date_columns variable is properly indented (line {i+1})")
                        break
                    elif line.startswith('        date_columns'):  # 8 spaces = too shallow
                        print(f"❌ date_columns variable has incorrect indentation (line {i+1})")
                        return False
            
            return True
        else:
            print(f"⚠️ Could not find the specific function pattern")
            return False
            
    except Exception as e:
        print(f"❌ Error analyzing function: {str(e)}")
        return False

def main():
    """Main test function."""
    print("🚀 Testing Indentation Fix")
    print("=" * 40)
    
    main_py_path = "dashboard/main.py"
    
    # Test 1: Basic syntax check
    syntax_ok = check_syntax_errors(main_py_path)
    
    # Test 2: Specific function structure check
    function_ok = test_specific_function(main_py_path)
    
    print(f"\n📋 TEST RESULTS")
    print(f"=" * 20)
    print(f"✅ Syntax Check: {'PASS' if syntax_ok else 'FAIL'}")
    print(f"✅ Function Structure: {'PASS' if function_ok else 'FAIL'}")
    
    if syntax_ok and function_ok:
        print(f"\n🎉 ALL TESTS PASSED!")
        print(f"🎯 The indentation error has been fixed successfully.")
        print(f"💡 The UnboundLocalError should no longer occur.")
    else:
        print(f"\n❌ SOME TESTS FAILED")
        print(f"🔧 Additional fixes may be needed.")

if __name__ == "__main__":
    main()