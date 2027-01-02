"""Downloads the original PDFs and course archives into docs/originals/ (not committed to git)."""
import pathlib
import urllib.request

FILES = {
    "03-bloch-understanding": "https://arxiv.org/pdf/2403.01047",
    "04-visualizing-states": "https://arxiv.org/pdf/2406.16556",
    "05-qubit-representations": "https://arxiv.org/pdf/2409.17197",
    "06-student-skills": "https://arxiv.org/pdf/2507.09656",
    "07-lyceum-quantum": "https://lib.iitta.gov.ua/id/eprint/736011/1/ED_576_Lehka_et_al.pdf",
    "08-knuba-notes": "https://repositary.knuba.edu.ua/server/api/core/bitstreams/90f0f4b1-3b91-4076-a90d-f553319c2a2d/content",
    "09-kpi-syllabus": "https://ipi.kpi.ua/wp-content/uploads/2026/03/Theory_of_quantum_information_and_computing-_denna2025_5.pdf",
    "11-qtris": "https://arxiv.org/pdf/2608.09430",
    "12-qubit-touchdown": "https://arxiv.org/pdf/2501.10449",
    "13-qubit-factory": "https://arxiv.org/pdf/2406.11995",
    "14-qupcakery": "https://par.nsf.gov/servlets/purl/10432370",
    "15-quantum-games": "https://par.nsf.gov/servlets/purl/10380115",
    "16-strengths-difficulties": "https://arxiv.org/pdf/2212.03726",
    "17-cnot": "https://arxiv.org/pdf/2604.16624",
    "18-measurement-mcq": "https://arxiv.org/pdf/2402.18072",
    "19-measurement": "https://arxiv.org/pdf/1602.05720",
    "20-qm-for-qc": "https://arxiv.org/pdf/1602.06666",
    "21-basics": "https://arxiv.org/pdf/2408.04859",
    "22-lab-learning": "https://arxiv.org/pdf/2511.02844",
    "23-software-course": "https://arxiv.org/pdf/2602.07589",
    "24-teaching-programming": "https://arxiv.org/pdf/2501.01446",
    "25-cs-training": "https://arxiv.org/pdf/2403.00885",
    "26-qiskit-undergrad": "https://arxiv.org/pdf/2101.11388",
    "27-ua-programming": "https://ceur-ws.org/Vol-2292/paper07.pdf",
    "28-k12-framework": "https://arxiv.org/pdf/2512.18886",
    "29-workforce": "https://arxiv.org/pdf/2202.08940",
    "30-ecosystem": "https://arxiv.org/pdf/2604.06293",
    "31-qubitquest": "https://arxiv.org/pdf/2604.24015",
    "32-qccs": "https://arxiv.org/pdf/2608.14459",
    "33-qiscit": "https://arxiv.org/pdf/2506.17122",
    # Textbook behind the tasks in "Sphere and phase" and "Catch the spy" (CC BY 4.0).
    "34-quantum-curious": "https://link.springer.com/content/pdf/10.1007/978-3-030-61601-4.pdf",
    "37-developer-challenges": "https://arxiv.org/pdf/2203.16969",
    "38-stackoverflow-mining": "https://arxiv.org/pdf/2604.15512",
    "39-educator-interviews": "https://arxiv.org/pdf/2510.00150",
}
# Course notebooks behind the other tasks (texts CC BY 4.0, code Apache 2.0).
ARCHIVES = {
    "35-qworld-bronze-qiskit": "https://gitlab.com/qworld/bronze-qiskit/-/archive/master/bronze-qiskit-master.zip",
    "36-qworld-silver": "https://gitlab.com/qworld/silver/-/archive/master/silver-master.zip",
}

out = pathlib.Path(__file__).parent / "originals"
out.mkdir(exist_ok=True)

downloads = [(n, u, ".pdf", b"%PDF") for n, u in FILES.items()]
downloads += [(n, u, ".zip", b"PK") for n, u in ARCHIVES.items()]

for name, url, suffix, magic in downloads:
    try:
        request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(request, timeout=60) as response:
            data = response.read()
        if not data.startswith(magic):
            print("WRONG FILE TYPE, open manually:", name, url)
            continue
        (out / f"{name}{suffix}").write_bytes(data)
        print("OK", name)
    except Exception as error:
        print("FAILED", name, url, error)
