import patchGlossShader from "./patchGlossShader";
import patchProjectVertexShader from "./patchProjectVertexShader";

 export default function initPatch() {
    patchGlossShader();
    patchProjectVertexShader();
}