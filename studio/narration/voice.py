from kokoro_onnx import Kokoro
import soundfile as sf
import numpy as np
import onnxruntime as rt
opt=rt.SessionOptions()
opt.intra_op_num_threads=2
opt.inter_op_num_threads=1
k=Kokoro.from_session(rt.InferenceSession("kokoro.onnx",sess_options=opt,providers=['CPUExecutionProvider']),"voices.bin")
