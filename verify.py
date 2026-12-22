import re

with open(r'C:\Users\astut\OneDrive\Documents\Default Project\latihan-skd-cpns2026\index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Check for any remaining Chinese characters
chinese_chars = re.findall(r'[\u4e00-\u9fff]+', content)
if chinese_chars:
    print('WARNING: Found Chinese characters:', chinese_chars)
else:
    print('OK: No Chinese characters found')

# Count questions
twk_count = content.count('category: "TWK"')
tiu_count = content.count('category: "TIU"')
tkp_count = content.count('category: "TKP"')
print(f'TWK questions: {twk_count}')
print(f'TIU questions: {tiu_count}')
print(f'TKP questions: {tkp_count}')
print(f'Total questions: {twk_count + tiu_count + tkp_count}')

# Check for incomplete explanations (ending with ...)
incomplete = re.findall(r'explanation:\s*"[^"]*\.\.\.\s*"', content)
if incomplete:
    print(f'WARNING: {len(incomplete)} incomplete explanation(s) found')
    for inc in incomplete:
        print(f'  - {inc[:80]}...')
else:
    print('OK: No incomplete explanations')

# Check all correct answers are within range
correct_matches = re.findall(r'correct:\s*(\d+)', content)
print(f'Total "correct:" fields: {len(correct_matches)}')
out_of_range = [c for c in correct_matches if int(c) > 4]
if out_of_range:
    print(f'WARNING: Out-of-range correct answers: {out_of_range}')
else:
    print('OK: All correct answers within range (0-4)')

print('\n=== FILE VERIFICATION COMPLETE ===')