import { DiscreteInterpolant } from 'three';
import { ObjectUtils } from '../../../utils';

export default class CustomDiscreteInterpolant extends DiscreteInterpolant {
    
    // eslint-disable-next-line no-useless-constructor
    constructor(parameterPositions, sampleValues, sampleSize, resultBuffer) {
        super(parameterPositions, sampleValues, sampleSize, resultBuffer);
    }


    interpolate_(i1, t0, t, t1) {
        let ii = i1 - 1;
        if (ObjectUtils.utilsFloatEqual(t, t1 , 0.016)) {
            ii = i1;
        }
        return this.copySampleValue_(ii);
    }
}