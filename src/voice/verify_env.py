"""
Environment and CUDA verification script for Voice Pipeline
"""
import sys

def verify_environment():
    print(f"Python executable: {sys.executable}")
    print(f"Python version: {sys.version}")
    try:
        import torch
        cuda_available = torch.cuda.is_available()
        print(f"PyTorch version: {torch.__version__}")
        print(f"CUDA available: {cuda_available}")
        if cuda_available:
            print(f"CUDA device count: {torch.cuda.device_count()}")
            print(f"CUDA device name: {torch.cuda.get_device_name(0)}")
        return cuda_available
    except ImportError as e:
        print(f"PyTorch not installed: {e}")
        return False

if __name__ == "__main__":
    is_cuda = verify_environment()
    sys.exit(0 if is_cuda else 1)
