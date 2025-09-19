from flask import Flask, request, render_template, jsonify
import pandas as pd
import joblib
from flask_cors import CORS  # Thêm CORS để cho phép gọi từ extension
import csv
import os
app = Flask(__name__)
CORS(app)  # Bật CORS toàn cục

# Tải mô hình và transformer đã lưu từ file .h5
model = joblib.load('spam_model.h5')
cv = joblib.load('cv_transformer.h5')

# Danh sách trong bộ nhớ để lưu lịch sử email
email_history = []

@app.route('/', methods=['GET', 'POST'])
def home():
    result = None
    spam_count = 0
    ham_count = 0
    if request.method == 'POST':
        email_text = request.form['email_text']
        email_text_count = cv.transform([email_text])
        prediction = model.predict(email_text_count)
        
        # Gán nhãn đơn giản để xử lý
        if prediction[0] == 1:
            label = "Spam"
            result = "This email is classified as SPAM (Unwanted/Promotional Content)."
        else:
            label = "Ham"
            result = "This email is classified as NOT SPAM (Legitimate/Important Content)."
        
        # Lưu lịch sử
        email_history.append({"Email": email_text, "Result": label})
        if len(email_history) > 5:
            email_history.pop(0)
        
        # Đếm số lượng spam / ham
        spam_count = sum(1 for email in email_history if email['Result'] == 'Spam')
        ham_count = sum(1 for email in email_history if email['Result'] == 'Ham')

        # Lưu vào file CSV như extension
        file_path = 'spam.csv'
        email_text_cleaned = email_text.replace('\n', ' ').replace('\r', '')
        with open(file_path, mode='a', newline='', encoding='utf-8') as f:
            writer = csv.writer(f, quoting=csv.QUOTE_MINIMAL)
            writer.writerow([label, email_text_cleaned])

    return render_template('index.html', result=result, email_history=email_history,
                           spam_count=spam_count, ham_count=ham_count)

# API cho extension gọi
@app.route('/api/predict', methods=['POST'])
def predict():
    data = request.get_json()
    print("📥 API received:", data)
    email_text = data.get('email', '')
    email_text_count = cv.transform([email_text])
    prediction = model.predict(email_text_count)

    result = "SPAM" if prediction[0] == 1 else "NOT SPAM"
    print("📤 API result:", result)
    return jsonify({'result': result})


# 🆕🆕🆕 API ghi phản hồi người dùng vào file spam.csv
@app.route('/api/feedback', methods=['POST'])
def feedback():
    data = request.get_json()
    email_text = data.get('email', '')
    label = data.get('label', '')  # 'spam' hoặc 'ham'

    if label.lower() not in ['spam', 'ham']:
        return jsonify({'status': 'error', 'message': 'Invalid label'}), 400

    file_path = 'spam.csv'

    # Xử lý email_text để thay thế các ký tự đặc biệt nếu có
    email_text_cleaned = email_text.replace('\n', ' ').replace('\r', '')  # Loại bỏ ký tự xuống dòng

    try:
        with open(file_path, mode='a', newline='', encoding='utf-8') as f:
            writer = csv.writer(f, quoting=csv.QUOTE_MINIMAL)  # Sử dụng QUOTE_MINIMAL để bao quanh dữ liệu khi cần
            writer.writerow([label, email_text_cleaned])  # Ghi vào file CSV mà không cần bao quanh bằng dấu ngoặc kép
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

    return jsonify({'status': 'success', 'message': 'Feedback saved'})
if __name__ == '__main__':
    app.run(debug=True)
