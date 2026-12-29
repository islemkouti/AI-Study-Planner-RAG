from livraison.secrets_ch9 import trouver_secrets


def test_detecteur_ch9():
    a="gsk_"+"Ab3"*18
    b="AIza"+"QZ8"*12
    c="Az9"*10
    assert trouver_secrets("GROQ_API_KEY="+a)==[f"gsk_…({len(a)} caractères)"]
    assert trouver_secrets("GROQ_API_KEY=\nGEMINI_API_KEY=")==[]
    assert trouver_secrets("GROQ_API_KEY: ${{ secrets.GROQ_API_KEY }}")==[]
    assert trouver_secrets(b+" "+a+" "+a)==trouver_secrets(b)+trouver_secrets(a)
    assert trouver_secrets("MISTRAL_API_KEY = '"+c+"'")==[f"{c[:4]}…({len(c)} caractères)"]
    assert trouver_secrets("pip install scikit-learn  # sk-learn")==[]
    assert a not in str(trouver_secrets(a))
