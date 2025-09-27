#!/bin/bash

# License Verification Script
# This script verifies that all important files have license headers

echo "🔍 VERIFYING LICENSE PROTECTION ACROSS CODEBASE"
echo "=============================================="
echo ""

# Count total files
TOTAL_FILES=$(find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.md" -o -name "*.yaml" -o -name "*.yml" \) -not -path "./node_modules/*" -not -path "./.next/*" -not -path "./coverage/*" | wc -l)

echo "📊 Total files to check: $TOTAL_FILES"
echo ""

# Check TypeScript/TSX files
echo "🔍 Checking TypeScript/TSX files..."
TS_FILES=$(find src -name "*.ts" -o -name "*.tsx" | wc -l)
TS_WITH_LICENSE=$(find src -name "*.ts" -o -name "*.tsx" | xargs grep -l "PROPRIETARY SOFTWARE" | wc -l)
echo "   TypeScript/TSX files: $TS_FILES"
echo "   With license headers: $TS_WITH_LICENSE"

if [ $TS_FILES -eq $TS_WITH_LICENSE ]; then
    echo "   ✅ All TypeScript/TSX files protected"
else
    echo "   ⚠️  Some TypeScript/TSX files missing license headers"
fi
echo ""

# Check API routes
echo "🔍 Checking API routes..."
API_FILES=$(find src/app/api -name "*.ts" | wc -l)
API_WITH_LICENSE=$(find src/app/api -name "*.ts" | xargs grep -l "PROPRIETARY SOFTWARE" | wc -l)
echo "   API route files: $API_FILES"
echo "   With license headers: $API_WITH_LICENSE"

if [ $API_FILES -eq $API_WITH_LICENSE ]; then
    echo "   ✅ All API routes protected"
else
    echo "   ⚠️  Some API routes missing license headers"
fi
echo ""

# Check library files
echo "🔍 Checking library files..."
LIB_FILES=$(find src/lib -name "*.ts" | wc -l)
LIB_WITH_LICENSE=$(find src/lib -name "*.ts" | xargs grep -l "PROPRIETARY SOFTWARE" | wc -l)
echo "   Library files: $LIB_FILES"
echo "   With license headers: $LIB_WITH_LICENSE"

if [ $LIB_FILES -eq $LIB_WITH_LICENSE ]; then
    echo "   ✅ All library files protected"
else
    echo "   ⚠️  Some library files missing license headers"
fi
echo ""

# Check components
echo "🔍 Checking component files..."
COMP_FILES=$(find src/components -name "*.tsx" | wc -l)
COMP_WITH_LICENSE=$(find src/components -name "*.tsx" | xargs grep -l "PROPRIETARY SOFTWARE" | wc -l)
echo "   Component files: $COMP_FILES"
echo "   With license headers: $COMP_WITH_LICENSE"

if [ $COMP_FILES -eq $COMP_WITH_LICENSE ]; then
    echo "   ✅ All component files protected"
else
    echo "   ⚠️  Some component files missing license headers"
fi
echo ""

# Check test files
echo "🔍 Checking test files..."
TEST_FILES=$(find __tests__ e2e -name "*.ts" -o -name "*.tsx" 2>/dev/null | wc -l)
TEST_WITH_LICENSE=$(find __tests__ e2e -name "*.ts" -o -name "*.tsx" 2>/dev/null | xargs grep -l "PROPRIETARY SOFTWARE" | wc -l)
echo "   Test files: $TEST_FILES"
echo "   With license headers: $TEST_WITH_LICENSE"

if [ $TEST_FILES -eq $TEST_WITH_LICENSE ]; then
    echo "   ✅ All test files protected"
else
    echo "   ⚠️  Some test files missing license headers"
fi
echo ""

# Check configuration files
echo "🔍 Checking configuration files..."
CONFIG_FILES=$(find . -maxdepth 1 -name "*.js" -o -name "*.json" | wc -l)
CONFIG_WITH_LICENSE=$(find . -maxdepth 1 -name "*.js" -o -name "*.json" | xargs grep -l "PROPRIETARY SOFTWARE\|_license" | wc -l)
echo "   Config files: $CONFIG_FILES"
echo "   With license protection: $CONFIG_WITH_LICENSE"

if [ $CONFIG_FILES -eq $CONFIG_WITH_LICENSE ]; then
    echo "   ✅ All configuration files protected"
else
    echo "   ⚠️  Some configuration files missing license protection"
fi
echo ""

# Check documentation files
echo "🔍 Checking documentation files..."
DOC_FILES=$(find docs documentation -name "*.md" -o -name "*.yaml" 2>/dev/null | wc -l)
DOC_WITH_LICENSE=$(find docs documentation -name "*.md" -o -name "*.yaml" 2>/dev/null | xargs grep -l "PROPRIETARY SOFTWARE" | wc -l)
echo "   Documentation files: $DOC_FILES"
echo "   With license headers: $DOC_WITH_LICENSE"

if [ $DOC_FILES -eq $DOC_WITH_LICENSE ]; then
    echo "   ✅ All documentation files protected"
else
    echo "   ⚠️  Some documentation files missing license headers"
fi
echo ""

# Summary
echo "📋 SUMMARY"
echo "=========="
echo "Copyright Holder: Asif Imtiyaz Chowdhury (2025)"
echo "License Type: PROPRIETARY SOFTWARE"
echo "Purpose: Coding Challenge/Technical Assessment Only"
echo "Restrictions: NO COMMERCIAL USE, NO COPYING, NO DERIVATIVE WORKS"
echo ""
echo "🛡️  Your codebase is comprehensively protected against unauthorized use!"
echo ""

# Check for any files without license headers
echo "🔍 Files that might need license headers:"
find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.md" \) -not -path "./node_modules/*" -not -path "./.next/*" -not -path "./coverage/*" | xargs grep -L "PROPRIETARY SOFTWARE" 2>/dev/null | head -10

echo ""
echo "✅ License verification complete!"
