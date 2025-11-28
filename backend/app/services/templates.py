"""Template service - Provides starter templates"""

from typing import List, Optional

from ..models import Template


TEMPLATES = [
    Template(
        id="dashboard",
        name="Dashboard",
        description="Data dashboard with charts and metrics",
        icon="📊",
        category="Analytics",
        code='''"""Analytics Dashboard with charts and metrics"""
import streamlit as st
import pandas as pd
import numpy as np

st.set_page_config(
    page_title="Analytics Dashboard",
    page_icon="📊",
    layout="wide"
)

st.title("📊 Analytics Dashboard")

# Generate sample data
@st.cache_data
def load_data():
    dates = pd.date_range(start="2024-01-01", periods=100, freq="D")
    return pd.DataFrame({
        "date": dates,
        "sales": np.random.randint(100, 1000, 100),
        "visitors": np.random.randint(500, 5000, 100),
        "conversion": np.random.uniform(0.01, 0.1, 100)
    })

df = load_data()

# Sidebar filters
st.sidebar.header("Filters")
date_range = st.sidebar.date_input(
    "Date Range",
    value=(df["date"].min(), df["date"].max())
)

# Metrics row
col1, col2, col3, col4 = st.columns(4)
with col1:
    st.metric("Total Sales", f"${df['sales'].sum():,.0f}", "+12%")
with col2:
    st.metric("Total Visitors", f"{df['visitors'].sum():,}", "+8%")
with col3:
    st.metric("Avg Conversion", f"{df['conversion'].mean():.2%}", "+2%")
with col4:
    st.metric("Revenue/Visitor", f"${df['sales'].sum()/df['visitors'].sum():.2f}", "+5%")

# Charts
st.subheader("Sales Over Time")
st.line_chart(df.set_index("date")["sales"])

col1, col2 = st.columns(2)
with col1:
    st.subheader("Visitors Trend")
    st.area_chart(df.set_index("date")["visitors"])
with col2:
    st.subheader("Conversion Rate")
    st.bar_chart(df.set_index("date")["conversion"])

# Data table
with st.expander("View Raw Data"):
    st.dataframe(df, use_container_width=True)
''',
    ),
    Template(
        id="chat",
        name="Chat App",
        description="ChatGPT-style chat interface",
        icon="💬",
        category="AI",
        code='''"""Chat Interface with message history"""
import streamlit as st

st.set_page_config(
    page_title="Chat",
    page_icon="💬",
    layout="centered"
)

st.title("💬 Chat Interface")

# Initialize chat history
if "messages" not in st.session_state:
    st.session_state.messages = []

# Display chat messages
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

# Chat input
if prompt := st.chat_input("Type your message..."):
    # Add user message
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)

    # Generate response (placeholder - integrate with your AI)
    response = f"You said: {prompt}"

    with st.chat_message("assistant"):
        st.markdown(response)
    st.session_state.messages.append({"role": "assistant", "content": response})

# Sidebar
with st.sidebar:
    st.header("Settings")
    if st.button("Clear Chat"):
        st.session_state.messages = []
        st.rerun()
''',
    ),
    Template(
        id="data_explorer",
        name="Data Explorer",
        description="Upload and explore CSV data",
        icon="📁",
        category="Data",
        code='''"""Data Explorer - Upload and analyze CSV files"""
import streamlit as st
import pandas as pd

st.set_page_config(
    page_title="Data Explorer",
    page_icon="📁",
    layout="wide"
)

st.title("📁 Data Explorer")

# File upload
uploaded_file = st.file_uploader("Upload your CSV file", type=["csv"])

if uploaded_file is not None:
    @st.cache_data
    def load_data(file):
        return pd.read_csv(file)

    df = load_data(uploaded_file)

    st.success(f"✅ Loaded {len(df)} rows and {len(df.columns)} columns")

    # Data overview tabs
    tab1, tab2, tab3 = st.tabs(["📋 Preview", "📊 Statistics", "📈 Visualization"])

    with tab1:
        st.subheader("Data Preview")
        st.dataframe(df.head(100), use_container_width=True)

    with tab2:
        st.subheader("Statistics")
        st.write(df.describe())

        st.subheader("Column Info")
        col_info = pd.DataFrame({
            "Type": df.dtypes,
            "Non-Null": df.count(),
            "Null": df.isna().sum()
        })
        st.dataframe(col_info)

    with tab3:
        st.subheader("Quick Visualization")
        numeric_cols = df.select_dtypes(include=["number"]).columns.tolist()

        if numeric_cols:
            col1, col2 = st.columns(2)
            with col1:
                x_col = st.selectbox("X-axis", numeric_cols)
            with col2:
                y_col = st.selectbox("Y-axis", numeric_cols, index=min(1, len(numeric_cols)-1))

            st.scatter_chart(df, x=x_col, y=y_col)
        else:
            st.warning("No numeric columns found for visualization")

else:
    st.info("👆 Upload a CSV file to get started")

    # Sample data option
    if st.button("Use Sample Data"):
        sample = pd.DataFrame({
            "name": ["Alice", "Bob", "Charlie", "Diana"],
            "age": [25, 30, 35, 28],
            "city": ["NYC", "LA", "Chicago", "Miami"],
            "salary": [50000, 60000, 70000, 55000]
        })
        st.dataframe(sample)
''',
    ),
    Template(
        id="form",
        name="Form Builder",
        description="Data entry form with validation",
        icon="📝",
        category="Forms",
        code='''"""Contact Form with validation"""
import streamlit as st
import pandas as pd
from datetime import datetime

st.set_page_config(
    page_title="Contact Form",
    page_icon="📝",
    layout="centered"
)

st.title("📝 Contact Form")

# Initialize submissions storage
if "submissions" not in st.session_state:
    st.session_state.submissions = []

# Form
with st.form("contact_form"):
    st.subheader("Enter your details")

    col1, col2 = st.columns(2)
    with col1:
        first_name = st.text_input("First Name *")
    with col2:
        last_name = st.text_input("Last Name *")

    email = st.text_input("Email *")
    phone = st.text_input("Phone")

    category = st.selectbox(
        "Category",
        ["General Inquiry", "Support", "Sales", "Partnership"]
    )

    message = st.text_area("Message *", height=150)

    priority = st.radio("Priority", ["Low", "Medium", "High"], horizontal=True)

    agree = st.checkbox("I agree to the terms and conditions *")

    submitted = st.form_submit_button("Submit", use_container_width=True)

    if submitted:
        errors = []
        if not first_name:
            errors.append("First name is required")
        if not last_name:
            errors.append("Last name is required")
        if not email or "@" not in email:
            errors.append("Valid email is required")
        if not message:
            errors.append("Message is required")
        if not agree:
            errors.append("You must agree to the terms")

        if errors:
            for error in errors:
                st.error(error)
        else:
            submission = {
                "timestamp": datetime.now().isoformat(),
                "name": f"{first_name} {last_name}",
                "email": email,
                "phone": phone,
                "category": category,
                "message": message,
                "priority": priority
            }
            st.session_state.submissions.append(submission)
            st.success("✅ Form submitted successfully!")
            st.balloons()

# Show submissions
if st.session_state.submissions:
    st.divider()
    st.subheader("Submissions")
    df = pd.DataFrame(st.session_state.submissions)
    st.dataframe(df, use_container_width=True)
''',
    ),
    Template(
        id="api_tester",
        name="API Tester",
        description="Test REST API endpoints",
        icon="🔌",
        category="Tools",
        code='''"""REST API Tester"""
import streamlit as st
import requests
import json

st.set_page_config(
    page_title="API Tester",
    page_icon="🔌",
    layout="wide"
)

st.title("🔌 REST API Tester")

# Request configuration
col1, col2 = st.columns([1, 4])

with col1:
    method = st.selectbox("Method", ["GET", "POST", "PUT", "DELETE", "PATCH"])

with col2:
    url = st.text_input("URL", placeholder="https://api.example.com/endpoint")

# Headers
with st.expander("Headers"):
    headers_text = st.text_area(
        "Headers (JSON format)",
        value='{"Content-Type": "application/json"}',
        height=100
    )

# Request body (for POST, PUT, PATCH)
if method in ["POST", "PUT", "PATCH"]:
    with st.expander("Request Body"):
        body_text = st.text_area(
            "Body (JSON format)",
            value="{}",
            height=150
        )

# Send request
if st.button("Send Request", type="primary", use_container_width=True):
    if not url:
        st.error("Please enter a URL")
    else:
        try:
            headers = json.loads(headers_text) if headers_text else {}

            with st.spinner("Sending request..."):
                if method == "GET":
                    response = requests.get(url, headers=headers, timeout=30)
                elif method == "POST":
                    body = json.loads(body_text) if body_text else {}
                    response = requests.post(url, headers=headers, json=body, timeout=30)
                elif method == "PUT":
                    body = json.loads(body_text) if body_text else {}
                    response = requests.put(url, headers=headers, json=body, timeout=30)
                elif method == "DELETE":
                    response = requests.delete(url, headers=headers, timeout=30)
                elif method == "PATCH":
                    body = json.loads(body_text) if body_text else {}
                    response = requests.patch(url, headers=headers, json=body, timeout=30)

            # Display response
            col1, col2, col3 = st.columns(3)
            with col1:
                status_color = "green" if response.status_code < 400 else "red"
                st.markdown(f"**Status:** :{status_color}[{response.status_code}]")
            with col2:
                st.markdown(f"**Time:** {response.elapsed.total_seconds():.3f}s")
            with col3:
                st.markdown(f"**Size:** {len(response.content)} bytes")

            # Response tabs
            tab1, tab2 = st.tabs(["Response Body", "Response Headers"])

            with tab1:
                try:
                    st.json(response.json())
                except:
                    st.code(response.text)

            with tab2:
                st.json(dict(response.headers))

        except json.JSONDecodeError as e:
            st.error(f"Invalid JSON: {e}")
        except requests.exceptions.RequestException as e:
            st.error(f"Request failed: {e}")
''',
    ),
    Template(
        id="blank",
        name="Blank App",
        description="Start from scratch",
        icon="✨",
        category="Basic",
        code='''"""Blank Streamlit App"""
import streamlit as st

st.set_page_config(
    page_title="My App",
    page_icon="✨",
    layout="wide"
)

st.title("✨ My Streamlit App")
st.write("Welcome! Start building your app here.")

# Add your code below
''',
    ),
]


class TemplateService:
    """Template management service"""

    def get_all(self) -> List[Template]:
        """Get all templates"""
        return TEMPLATES

    def get(self, template_id: str) -> Optional[Template]:
        """Get a template by ID"""
        for template in TEMPLATES:
            if template.id == template_id:
                return template
        return None

    def get_by_category(self, category: str) -> List[Template]:
        """Get templates by category"""
        return [t for t in TEMPLATES if t.category == category]


# Singleton instance
template_service = TemplateService()
