#!/usr/bin/env python3
"""
Test script to verify that unwanted UI elements have been removed from the dashboard.
"""

def check_ui_cleanup(file_path="dashboard/main.py"):
    """Check if unwanted UI elements have been removed."""
    print(f"🧹 Checking UI Cleanup in: {file_path}")
    print("=" * 50)
    
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            content = file.read()
        
        # Check for removed elements
        removed_elements = [
            "👤 User Information",
            "Demo User", 
            "admin@example.com",
            "Role:</strong> Staff",
            "Status:</strong>",
            "📊 Quick Stats",
            "📤 No data uploaded yet",
            "Single-page mode: All features are on this page"
        ]
        
        found_elements = []
        for element in removed_elements:
            if element in content:
                found_elements.append(element)
        
        print(f"🔍 Checking for removed elements...")
        
        if found_elements:
            print(f"❌ Still found {len(found_elements)} unwanted elements:")
            for element in found_elements:
                print(f"   - {element}")
            return False
        else:
            print(f"✅ All unwanted UI elements successfully removed!")
            return True
            
    except Exception as e:
        print(f"❌ Error reading file: {str(e)}")
        return False

def check_session_state_cleanup(file_path="dashboard/main.py"):
    """Check if user_info has been removed from session state."""
    print(f"\n🔧 Checking Session State Cleanup...")
    
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            content = file.read()
        
        # Check if user_info is still in session state defaults
        if "'user_info':" in content:
            print(f"❌ user_info still found in session state")
            return False
        else:
            print(f"✅ user_info successfully removed from session state")
            return True
            
    except Exception as e:
        print(f"❌ Error checking session state: {str(e)}")
        return False

def check_simplified_panel(file_path="dashboard/main.py"):
    """Check if the top info panel has been simplified."""
    print(f"\n📱 Checking Info Panel Simplification...")
    
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            content = file.read()
        
        # Check if the function is now simplified
        if "render_top_info_panel" in content:
            # Look for the simplified version
            if "Simplified info panel with just helpful tip" in content:
                print(f"✅ Info panel successfully simplified")
                return True
            else:
                print(f"❌ Info panel still contains complex UI elements")
                return False
        else:
            print(f"⚠️ render_top_info_panel function not found")
            return False
            
    except Exception as e:
        print(f"❌ Error checking info panel: {str(e)}")
        return False

def main():
    """Main test function."""
    print("🚀 Testing UI Cleanup")
    print("=" * 60)
    
    # Test 1: Check if unwanted elements are removed
    ui_clean = check_ui_cleanup()
    
    # Test 2: Check session state cleanup
    session_clean = check_session_state_cleanup()
    
    # Test 3: Check panel simplification
    panel_clean = check_simplified_panel()
    
    print(f"\n📋 CLEANUP RESULTS")
    print(f"=" * 30)
    print(f"✅ UI Elements Removed: {'PASS' if ui_clean else 'FAIL'}")
    print(f"✅ Session State Clean: {'PASS' if session_clean else 'FAIL'}")
    print(f"✅ Panel Simplified: {'PASS' if panel_clean else 'FAIL'}")
    
    if ui_clean and session_clean and panel_clean:
        print(f"\n🎉 ALL CLEANUP TESTS PASSED!")
        print(f"🎯 Unwanted UI elements successfully removed.")
        print(f"💡 Dashboard is now cleaner and more focused.")
    else:
        print(f"\n❌ SOME CLEANUP INCOMPLETE")
        print(f"🔧 Additional cleanup may be needed.")

if __name__ == "__main__":
    main()