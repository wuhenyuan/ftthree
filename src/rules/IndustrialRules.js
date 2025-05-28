/* eslint-disable default-case */
/* eslint-disable no-undef */
import { MeshStandardMaterial, Vector3, InstancedBufferAttribute, Matrix4 } from 'three';
import { BaseUtils, ObjectUtils, MathTool } from '../utils';
import { _transformEvent } from '../events';
import { MoveType } from './viewer/OriginSettingViewer';
import { DirectY, ContraryY } from '../constants';
import { AdsorptionDir } from './viewer/AdsorptionSetting';

export const MovingRules = {
  LR: [2, 3, 4, 5, 6, 7, 13, 15],
  LRFB: [0, 1, 8, 9, 10, 11, 14]
};

const json1 = [
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 5,
      position: '[0.1291954108156618, 0.17977075352855093, 0.09800000052309703]'
    },
    rotation: [90, 90, 0],
    url: 'http://10.0.3.243:60034/public/models/glb/离子风扇.glb',
    adsorptionRule: [
      {
        name: '3DGeom-29',
        type: 4,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034//models/glb/皮带线侧边桌.glb'
      },
      {
        name: '3DGeom-31',
        type: 5,
        offset: [0, 0, 0],
        orientation: 5,
        url: 'http://10.0.3.243:60034//models/glb/皮带线侧边桌.glb'
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [-0.04458049684762955, -0.14084599912166598, 0.03034999966621399]
    },
    rotation: [0, 0, 180],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/10435d07-1a1b-416f-bccb-941930b50cd5.glb',
    adsorptionRule: [
      {
        name: '3DGeom-25',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [1.0157256161643404, 1.5204234145189492e-18, -0.2129400586211574]
    },
    rotation: [0, 0, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
    adsorptionRule: []
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [-0.008616000413894653, -0.10918399691581726, 0.01982250064611435]
    },
    rotation: [0, 0, 180],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/16ea4e8c-cbcc-40de-89ca-44e5f435e7b4.glb',
    adsorptionRule: [
      {
        name: '3DGeom-25',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [1.0107256424357802, 2.648974805948069e-13, -0.24952165717123254]
    },
    rotation: [0, 0, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/1dda7abb-fa7d-4631-8e11-82355132263b.glb',
    adsorptionRule: []
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [1.000000024762727, 1.804778526712373e-16, -0.024900001644771914]
    },
    rotation: [0, 0, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/393d690c-0efa-4498-bc96-bf9282d56c6e.glb',
    adsorptionRule: []
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [0.015001002699136734, -0.06684599816799165, -0.02700849622488022]
    },
    rotation: [0, 0, 180],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/3aea60da-8959-4d33-9eac-77e83c77716b.glb',
    adsorptionRule: [
      {
        name: '3DGeom-25',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [-0.027395498007535934, -0.13652978363491466, -0.07674620217880046]
    },
    rotation: [-120, 0, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/3e3da917-6c54-4437-9214-32302e25b605.glb',
    adsorptionRule: [
      {
        name: '3DGeom-25',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [-0.05514499531115152, -0.13892602177348418, -0.0697149932384491]
    },
    rotation: [0, 0, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/52ae89b2-0ab2-4728-9b1b-8c98fb10081b.glb',
    adsorptionRule: [
      {
        name: '3DGeom-25',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [0.015001002699136734, -0.06684599816799165, -0.02700849622488022]
    },
    rotation: [0, 0, 180],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/8f8de815-ced4-4dc5-a571-f8b75a5c8c5c.glb',
    adsorptionRule: [
      {
        name: '3DGeom-25',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 0,
      position: [0, 0, 0]
    },
    rotation: [0, 0, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/98865a34-8174-4973-a85b-7d9b70adf3dc.glb',
    adsorptionRule: []
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 0,
      position: [0, 0, 0]
    },
    rotation: [0, 0, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/d33988a3-77fd-44c5-ae76-34bd542cca9d.glb',
    adsorptionRule: [
      {
        name: '3DGeom-41',
        type: 6,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/1dda7abb-fa7d-4631-8e11-82355132263b.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [-0.018233001232147203, -0.17893801707229895, -0.037110974903637184]
    },
    rotation: [0, 180, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/e7accee3-4c41-475e-aada-b97c54c00655.glb',
    adsorptionRule: [
      {
        name: '3DGeom-25',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [-0.027395498007535934, -0.13652978363491466, -0.07674620217880046]
    },
    rotation: [-120, 0, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/f5c513fe-2211-4aaf-bbfa-addf39f44079.glb',
    adsorptionRule: [
      {
        name: '3DGeom-25',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [-0.027395498007535934, -0.13652978363491466, -0.07674620217880046]
    },
    rotation: [-120, 0, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/fd1cc201-1eff-4a0f-a3b3-2b686500976c.glb',
    adsorptionRule: [
      {
        name: '3DGeom-25',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 0,
      position: [0, 0, 0]
    },
    rotation: [0, -90, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/02558fad-d460-46a4-9868-da87ccac87d5.glb',
    adsorptionRule: [
      {
        name: '3DGeom-33',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: false
      },
      {
        name: '3DGeom-5',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/d33988a3-77fd-44c5-ae76-34bd542cca9d.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 5,
      position: [0.07366458944709209, 0.09499999594650725, 0.1840291813400414]
    },
    rotation: [0, -90, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/0a1af6da-e6c8-415b-99d7-7357b3c72a27.glb',
    adsorptionRule: [
      {
        name: '3DGeom-29',
        type: 4,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb'
      },
      {
        name: '3DGeom-31',
        type: 5,
        offset: [0, 0, 0],
        orientation: 5,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: true
      },
      {
        name: '3DGeom-1',
        type: 4,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/d33988a3-77fd-44c5-ae76-34bd542cca9d.glb'
      },
      {
        name: '3DGeom-6',
        type: 5,
        offset: [0, 0, 0],
        orientation: 5,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/d33988a3-77fd-44c5-ae76-34bd542cca9d.glb',
        autoSyncActive: true
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 5,
      position: [-0.0203513322628035, 0.19115379741333954, -0.03481062184376503]
    },
    rotation: [0, -90, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/380ef6da-bb2b-4800-9f48-b6266a363376.glb',
    adsorptionRule: [
      {
        name: '3DGeom-47',
        type: 4,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb'
      },
      {
        name: '3DGeom-84',
        type: 5,
        offset: [0, 0, 0],
        orientation: 5,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: true
      },
      {
        name: '3DGeom-26',
        type: 4,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
        autoSyncActive: true
      },
      {
        name: '3DGeom-3',
        type: 0,
        offset: [0, 0, 0],
        orientation: 0,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/d33988a3-77fd-44c5-ae76-34bd542cca9d.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [0.9821547430828919, -1.5072207026820214e-12, 0.4352369018426535]
    },
    rotation: [0, -90, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
    adsorptionRule: []
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [0.007810243411667736, 0.0007158674178477931, -0.018632709777881725]
    },
    rotation: [0, 0, -90],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/77a4c063-21ff-4738-84cc-ddf431014df0.glb',
    adsorptionRule: [
      {
        name: '3DGeom-62',
        type: 6,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/c17515a1-abdc-4752-9579-72c9103d5fe3.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 0,
      position: [0, 0, 0]
    },
    rotation: [0, -90, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/785c25b8-9494-47c5-8fd7-68203debda29.glb',
    adsorptionRule: [
      {
        name: '3DGeom-46',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: false
      },
      {
        name: '3DGeom-83',
        type: 0,
        offset: [0, 0, 0],
        orientation: 5,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 5,
      position: [1.1600065962068433, 1.120450723468481, -0.33876836750564837]
    },
    rotation: [0, -90, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/850fb863-4476-42b8-80e2-89e987e1fafc.glb',
    adsorptionRule: [
      {
        name: '3DGeom-1',
        type: 4,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/d33988a3-77fd-44c5-ae76-34bd542cca9d.glb'
      },
      {
        name: '3DGeom-6',
        type: 5,
        offset: [0, 0, 0],
        orientation: 5,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/d33988a3-77fd-44c5-ae76-34bd542cca9d.glb',
        autoSyncActive: true
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [-0.08543044945272893, -0.0009433017657811352, -0.1921628016138378]
    },
    rotation: [0, -90, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/8ce718a0-d7f9-4115-aff5-aeae7c022dcd.glb',
    adsorptionRule: [
      {
        name: '3DGeom-46',
        type: 0,
        offset: [0, 0, 0],
        orientation: 0,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: true
      },
      {
        name: '3DGeom-83',
        type: 0,
        offset: [0, 0, 0],
        orientation: 5,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [0.011781626371677734, -3.6697147835089417e-14, 0.008855884072869701]
    },
    rotation: [0, -90, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/97196b52-56de-40db-8f8f-a6c9fb7831e2.glb',
    adsorptionRule: [
      {
        name: '3DGeom-58',
        type: 6,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/c17515a1-abdc-4752-9579-72c9103d5fe3.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 0,
      position: [0, 0, 0]
    },
    rotation: [0, 0, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/a1a71467-33fd-40b1-96b9-d36f914707ff.glb',
    adsorptionRule: []
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 0,
      position: [0, 0, 0]
    },
    rotation: [0, 90, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/b34dad2d-fe4b-42a6-86ad-a8c0bf1d2e8d.glb',
    adsorptionRule: [
      {
        name: '3DGeom-46',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: false
      },
      {
        name: '3DGeom-83',
        type: 0,
        offset: [0, 0, 0],
        orientation: 5,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: false
      },
      {
        name: '3DGeom-25',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 5,
      position: [-0.0505781369124383, 0.08855999668488024, 0.03434393982966523]
    },
    rotation: [0, -90, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/bf81a9b9-1197-4bb6-b6eb-2534aad4553c.glb',
    adsorptionRule: [
      {
        name: '3DGeom-47',
        type: 4,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb'
      },
      {
        name: '3DGeom-84',
        type: 5,
        offset: [0, 0, 0],
        orientation: 5,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: true
      },
      {
        name: '3DGeom-26',
        type: 4,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb'
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [0.10638514170194187, 1.3060179271384698e-8, 0.04213331629930139]
    },
    rotation: [0, -90, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/c17515a1-abdc-4752-9579-72c9103d5fe3.glb',
    adsorptionRule: [
      {
        name: '3DGeom-46',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: false
      },
      {
        name: '3DGeom-83',
        type: 0,
        offset: [0, 0, 0],
        orientation: 5,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: false
      },
      {
        name: '3DGeom-25',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/14c986e7-2f3d-4a78-b7c5-220a14350bbb.glb',
        autoSyncActive: false
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 5,
      position: [0.1291954108156618, 0.17977075352855093, 0.09800000052309703]
    },
    rotation: [90, 90, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/dcdcdd6b-36e3-4583-9c6a-c1cb88bf3205.glb',
    adsorptionRule: [
      {
        name: '3DGeom-29',
        type: 4,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb'
      },
      {
        name: '3DGeom-31',
        type: 5,
        offset: [0, 0, 0],
        orientation: 5,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: true
      },
      {
        name: '3DGeom-1',
        type: 4,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/d33988a3-77fd-44c5-ae76-34bd542cca9d.glb'
      },
      {
        name: '3DGeom-6',
        type: 5,
        offset: [0, 0, 0],
        orientation: 5,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/d33988a3-77fd-44c5-ae76-34bd542cca9d.glb',
        autoSyncActive: true
      }
    ]
  },
  {
    name: null,
    moveType: 99,
    originRule: {
      type: 1,
      position: [-0.029415906589566276, -9.119817130151552e-12, 0.028131169863417405]
    },
    rotation: [0, 0, 0],
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/f09de315-ee8d-43af-ba84-955f07872776.glb',
    adsorptionRule: [
      {
        name: '3DGeom-15',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
        autoSyncActive: false
      },
      {
        name: '3DGeom-41',
        type: 0,
        offset: [0, 0, 0],
        orientation: 4,
        url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2125/1dda7abb-fa7d-4631-8e11-82355132263b.glb',
        autoSyncActive: false
      }
    ]
  }
];

/*
 * 工业规则
 */
export default class IndustrialRules {
  constructor(app) {
    this.app = app;
    // this.rules = {
    //   // 皮带线侧边桌
    //   0: {
    //     // 吸附目标
    //     hits: [`pPlane1`],
    //     // 是否跟随旋转
    //     followRotation: false
    //   },
    //   // 棉签
    //   1: {
    //     hits: [`3DGeom-46`, `3DGeom-83`],
    //     highLights: [`3DGeom-46`, `3DGeom-83`],
    //     followRotation: true,
    //     left: [],
    //     right: [13]
    //   },
    //   // 刷枪
    //   2: {
    //     hits: [`3DGeom-31`, `3DGeom-29`],
    //     followRotation: true,
    //     highLights: [`3DGeom-31`, `3DGeom-29`]
    //   },
    //   // 典籍电脑
    //   3: {
    //     hits: [`3DGeom-31`, `3DGeom-29`],
    //     followRotation: true,
    //     highLights: [`3DGeom-31`, `3DGeom-29`],
    //     left: [],
    //     right: [7]
    //   },
    //   // 电动起
    //   4: {
    //     hits: [`3DGeom-47`, `3DGeom-84`],
    //     followRotation: true,
    //     highLights: [`3DGeom-47`, `3DGeom-84`],
    //     left: [6],
    //     right: []
    //   },
    //   // 跨桥
    //   5: {
    //     hits: [`3DGeom-15`],
    //     highLights: [`3DGeom-15`]
    //   },
    //   // 垃圾盒
    //   6: {
    //     hits: [`3DGeom-47`, `3DGeom-84`],
    //     highLights: [`3DGeom-47`, `3DGeom-84`],
    //     followRotation: true,
    //     left: [],
    //     right: [4]
    //   },
    //   // 离子风扇
    //   7: {
    //     hits: [`3DGeom-31`, `3DGeom-29`],
    //     followRotation: true,
    //     highLights: [`3DGeom-31`, `3DGeom-29`],
    //     left: [3],
    //     right: []
    //   },
    //   // 螺丝盒
    //   8: {
    //     hits: [`3DGeom-119`],
    //     followRotation: true,
    //     highLights: [`3DGeom-119`]
    //   },
    //   // 镊子
    //   9: {
    //     hits: [`3DGeom-62`],
    //     followRotation: true,
    //     highLights: [`3DGeom-62`]
    //   },
    //   // 物料放置区
    //   10: {
    //     hits: [`3DGeom-46`, `3DGeom-83`],
    //     highLights: [`3DGeom-46`, `3DGeom-83`],
    //     followRotation: true,
    //     left: [11],
    //     right: []
    //   },
    //   // 小物料盒
    //   11: {
    //     hits: [`3DGeom-46`, `3DGeom-83`],
    //     highLights: [`3DGeom-46`, `3DGeom-83`],
    //     followRotation: true,
    //     left: [13],
    //     right: [10]
    //   },
    //   // ME治具设备
    //   13: {
    //     hits: [`3DGeom-46`, `3DGeom-83`],
    //     highLights: [`3DGeom-46`, `3DGeom-83`],
    //     followRotation: true,
    //     left: [1],
    //     right: [11]
    //   },
    //   // NG螺丝盒
    //   14: {
    //     hits: [`3DGeom-58`],
    //     highLights: [`3DGeom-58`],
    //     followRotation: true
    //   },
    //   // wip放置区
    //   15: {
    //     hits: [`3DGeom-33`],
    //     highLights: [`3DGeom-33`],
    //     multiple: true
    //   }
    // };

    this.updareRules();

    this.currRule = {
      object: null, // 对象
      moveType: null, // 移动类型
      hits: null, // 检测对象
      highLights: null, // 高亮对象
      adsorptionRule: null // 吸附规则
    };

    this.highLightMaterial = new MeshStandardMaterial({
      color: 0x00ff00,
      emissive: 0x00ff00,
      // depthTest: false
      transparent: true,
      depthWrite: false
    });

    this.maps = {};

    this.highLightMesh = null;

    this.highLightColor = '#00ff00';
  }

  updareRules(
    json = [
      {
        url: `public/models/glb/离子风扇.glb`,
        rotation: [90, 90, 0],
        originRule: {
          // 原点规则
          type: 5,
          position: [0.1291954108156618, 0.17977075352855093, 0.09800000052309703]
        },
        adsorptionRule: [
          // 吸附规则
          {
            name: '3DGeom-29',
            type: 4,
            offset: [0, 0, 0],
            orientation: 4,
            url: '/models/glb/皮带线侧边桌.glb'
          },
          {
            name: '3DGeom-31',
            type: 5,
            offset: [0, 0, 0],
            orientation: 5,
            url: '/models/glb/皮带线侧边桌.glb'
          }
        ],
        moveType: 0
      },
      {
        url: `/models/glb/皮带线侧边桌.glb`,
        rotation: [0, -90, 0],
        originRule: undefined,
        adsorptionRule: undefined,
        moveType: 99
      }
    ]
  ) {
    this.rules = {};
    json.forEach(el => {
      if (!this.rules[el.url]) this.rules[el.url] = {};
      this.rules[el.url] = el;
    });
  }

  // 获取吸附规则
  getAdsorptionData(adsorptionRule, url, name) {
    if (!url || !name) return null;
    const adsorption = adsorptionRule.find(el => el.url === url && el.name === name);

    return adsorption;
  }

  prepare(object) {
    // 设置旋转
    if (this.rules[object.url]) {
      object.node.model.rotation.set(
        ...MathTool.anglesToRadians(this.rules[object.url].rotation.slice(0, 3))
      );
      object.moveType =
        this.rules[object.url].moveType === undefined ? 99 : this.rules[object.url].moveType;
      object.node.moveType = object.moveType;

      //  // ME治具碰撞需要
      //  if (object.node.isIndustrialModelNode && object.node.moveType === 13 && !object.node.instance) {
      //   this.collisionBox = ObjectUtils.utilsGetBoxLocalEX(this, false, false, o => o.name === `3DGeom-119`);
      // }

      // 重置原点
      if (this.rules[object.url].originRule?.position) {
        const origin = new Vector3().fromArray(this.rules[object.url].originRule.position);
        object.node._resetOriginal(origin);

        // object.node.model.position.set(...this.rules[object.url].originRule.position);
      }
    }

    ObjectUtils.utilsSetBoxLocal(object.node, undefined, undefined, true);

    if (object.node.isIndustrialModelNode) {
      object.node.model.boxLocal = object.node.boxLocal;
    }
  }

  fitToPoint(object, intersectResult) {
    // if (this.rules[object.url]) {
    const { position } = intersectResult;
    // 先处理吸附
    const { adsorptionRule } = this.currRule;
    if (adsorptionRule) {
      const adsorption = this.getAdsorptionData(
        adsorptionRule,
        intersectResult.object?.url,
        intersectResult.instanceMesh?.name
      );
      if (adsorption && this.rules[object.url]) {
        const _axisZ = AdsorptionDir[adsorption.orientation];

        // 设置朝向
        object.node.proxyGroup.lookAt(
          object.node.proxyGroup.position.clone().addScaledVector(_axisZ, 1)
        );
        object.node.proxyGroup.updateMatrixWorld(true);
        object.node.proxyGroup.dispatchEvent(_transformEvent);
        object.updateTransForm('rotate');

        // 设置吸附点
        if (intersectResult.instanceMesh && this.currRule.moveType !== MoveType[`99`]) {
          const boxLocal = intersectResult.instanceMesh.geometry.boundingBox
            .clone()
            .applyMatrix4(intersectResult.object.node.proxyGroup.matrixWorld);
          switch (adsorption.type) {
            case 0:
            case 1:
              position[2] = (boxLocal.min.z + boxLocal.max.z) / 2;
              break;
            case 2:
            case 3:
            case 4:
            case 5:
              position[1] = (boxLocal.min.y + boxLocal.max.y) / 2;
              break;
          }
        }
        if (adsorption.offset) {
          position[0] += adsorption.offset[0];
          position[1] += adsorption.offset[1];
          position[2] += adsorption.offset[2];
        }
      }

      // let origin;
      // if (this.rules[object.url].originRule?.position)
      //   origin = new Vector3().fromArray(this.rules[object.url].originRule.position);
      object.fitToPoint(position, new Vector3());
    } else {
      object.fitToPoint(position);
    }
    // }
  }

  checkPositionRules(positionType) {
    const { target } = this;
    const rule = this.rules[this.currRule.moveType];
    if (!target || !rule[positionType] || !rule[positionType].length) {
      return true;
    }

    if (positionType === 'left' && this.target.node.objData?.R?.object) {
      if (rule.left.includes(this.target.node.objData.R.object.moveType)) {
        return false;
      }
    }

    if (positionType === 'right' && this.target.node.objData?.L?.object) {
      if (rule.right.includes(this.target.node.objData.L.object.moveType)) {
        return false;
      }
    }

    return true;
  }

  addOnlyType(hitMesh, hitObject, targetObject, moveType, instanceId) {
    if (!hitMesh) return;

    if (!this.currRule.multiple) {
      if (!this.maps[`${moveType}_${hitMesh.id}`]) {
        this.maps[`${moveType}_${hitMesh.id}`] = [];
      }
      ObjectUtils.utilsArrayAddNode(this.maps[`${moveType}_${hitMesh.id}`], instanceId);
    }

    // 碰撞对象集合
    if (!hitMesh.collisionTargets) {
      // eslint-disable-next-line no-param-reassign
      hitMesh.collisionTargets = [];
    }

    if (!BaseUtils.isValid(targetObject.hitInstanceId)) {
      // eslint-disable-next-line no-param-reassign
      targetObject.hitInstanceId = instanceId;
    }

    // 刷枪不处理碰撞
    if (targetObject.moveType !== 2)
      ObjectUtils.utilsArrayAddNode(hitMesh.collisionTargets, targetObject);

    this.updateTempInstancedMesh(hitMesh);

    if (hitObject.isIndustrialModel) {
      hitObject.addAttachment(targetObject, hitMesh);
    }

    // eslint-disable-next-line no-param-reassign
    targetObject.hitMesh = hitMesh;
  }

  removeOnlyType(hitMesh, hitObject, targetObject, moveType, instanceId) {
    if (!hitMesh) return;

    if (!this.currRule.multiple) {
      ObjectUtils.utilsArrayRemoveNode(this.maps[`${moveType}_${hitMesh.id}`], instanceId);
    }

    // eslint-disable-next-line no-param-reassign
    targetObject.hitInstanceId = null;

    ObjectUtils.utilsArrayRemoveNode(hitMesh.collisionTargets, targetObject);
  }

  checkRules() {
    // const flag1 = this.checkPositionRules('left');
    // const flag2 = this.checkPositionRules('right');
    // let flag3 = true;
    // let flag4 = true;
    // // 左右边界检测
    // if (MoveType[this.target.moveType] === 'LR') {
    //   flag3 =
    //     this.target.node.objData.distance.L !== -1 && this.target.node.objData.distance.R !== -1;
    // }

    // // 左右前后边界检测
    // if (MoveType[this.target.moveType] === 'LRFB') {
    //   flag4 =
    //     this.target.node.objData.distance.L !== -1 &&
    //     this.target.node.objData.distance.R !== -1 &&
    //     this.target.node.objData.distance.F !== -1 &&
    //     this.target.node.objData.distance.B !== -1;
    // }

    // return flag3 && flag4;

    return true;
  }

  addRayCastInclude() {
    if (this.target && this.target.onlyFit) {
      this.currRule.hits = [this.target.onlyFit];
      this.currRule.hits.forEach(el => {
        this.app.raycaster.addInclude(el);
      });

      // 无规则检测所有
      if (!this.rules[this.target.url] || !this.rules[this.target.url].adsorptionRule) {
        this.app.raycaster.removeAllInclude();
      }
    } else {
      const hits = this.currRule.adsorptionRule || [];
      const hitsObj = [];
      hits.forEach(hit => {
        const objs = this.findTargetObjects(hit.url, hit.name);

        objs.forEach(obj => {
          if (obj) {
            if (!obj.isTempInstancedMesh) {
              this.app.raycaster.addInclude(obj);
              ObjectUtils.utilsArrayAddNode(hitsObj, obj);
            }
          }
        });
      });

      this.currRule.hits = hitsObj;
    }
    this.getRulerRayCastInclude();
  }

  findTargetObjects(url, name) {
    // ObjectUtils.utilsGetObjects
    const targetModels = ObjectUtils.utilsGetObjects(
      app.objectManger.modelLayer,
      o => o.userData?.url === url
    );

    let objs = [];
    targetModels.forEach(el => {
      objs = objs.concat(ObjectUtils.utilsGetObjects(el.instance || el, o => o.name === name));
    });

    return objs;
  }

  /**
   * 
   * 添加高亮对象
  */
  addHighLights() {
    this.resetHighLights();

    // if (this.target && this.target.onlyFit) {
    //   // 移动治具只高亮治具对应吸附对象
    //   this.currRule.highLights = [this.target.onlyFit];
    //   this.currRule.highLights.forEach(obj => {
    //     this.setHighLights(obj);
    //   });
    // } else {
      const highLights = this.currRule.adsorptionRule || [];

      if (highLights.length) {
        const highLightObjs = [];
        highLights.forEach(el => {
          const objs = this.findTargetObjects(el.url, el.name);

          objs.forEach(obj => {
            if (obj && !highLightObjs.includes(obj)) {
              ObjectUtils.utilsArrayAddNode(highLightObjs, obj);
              this.setHighLights(obj);
            }
          });
        });

        this.currRule.highLights = highLightObjs;
      }
    // }
  }

  getTempInstancedMesh(obj) {
    if (!obj.isInstancedMesh) return obj;
    if (!obj.tempInstancedMesh) {
      obj.tempInstancedMesh = obj.clone();
      obj.tempInstancedMesh.isTempInstancedMesh = true;
      obj.tempInstancedMesh.renderOrder = 999999999;
    }

    obj.tempInstancedMesh.instanceMatrix = obj.instanceMatrix.clone();
    obj.tempInstancedMesh.count = obj.count;

    this.app.scene.add(obj.tempInstancedMesh);

    return obj.tempInstancedMesh;
  }

  updateTempInstancedMesh(obj) {
    if (this.currRule.moveType === undefined) return;
    if (obj.tempInstancedMesh) {
      const values = this.maps[`${this.currRule.moveType}_${obj.id}`];
      if (values && values.length) {
        this.filterInstanceMatrix(obj, values);
      }
    }
  }

  filterInstanceMatrix(instanceMesh, values) {
    let newIndex = 0;
    const matrix4s = [];
    const targetInstanceMesh = instanceMesh.tempInstancedMesh;

    for (let i = 0; i < instanceMesh.count; i++) {
      if (!values.includes(i) || (this.target && this.target.hitInstanceId === i)) {
        const matrix = new Matrix4();
        instanceMesh.getMatrixAt(i, matrix);
        matrix4s.push(matrix);
        newIndex++;
      }
    }

    const newInstanceMatrix = new InstancedBufferAttribute(new Float32Array(newIndex * 16), 16);
    newInstanceMatrix.count = newIndex;
    targetInstanceMesh.instanceMatrix = newInstanceMatrix;
    for (let i = 0; i < newIndex; i++) {
      targetInstanceMesh.setMatrixAt(i, matrix4s[i]);
    }
  }

  // 设置高亮节点
  setHighLights(obj) {
    if (obj.material) {
      const tempInstancedMesh = this.getTempInstancedMesh(obj);
      tempInstancedMesh.material = this.highLightMaterial;
      // this.updateTempInstancedMesh(obj);
    }
  }

  // 添加标注射线目标
  getRulerRayCastInclude() {
    const objs = [];
    this.app.objectManger.modelLayer.children.forEach(o => {
      if (this.getRulerTest(o)) {
        objs.push(o);
      }
    });
    objs.forEach(obj => {
      this.app.raycaster.addInclude(obj);
    });
  }

  get target() {
    return this.app.industrialModelInputManager.target;
  }

  getRulerTest(o) {
    // if (MoveType[o.moveType] === MoveType['99']) return null;
    // if (MoveType[o.moveType] === MoveType['99'])
    //   return (
    //     o.isIndustrialModelNode && o.moveType === this.currRule.moveType && o !== this.target.node
    //   );
    if (!this.target.moveType || MoveType[this.target.moveType] === 'FREE') {
      return (
        (MoveType[o.moveType] === 'FREE' || o.moveType === undefined) && o !== this.target.node
      );
    }

    return o.isIndustrialModelNode && o !== this.target.node;
  }

  updateForward(position, object) {
    if (!object.node.proxyGroup) return;
    // 处理朝向问题
    if (object.moveType !== 0) {
      this.target.isForward = object.isForward;
    } else {
      const cen = object.node.proxyGroup.boxLocal
        .clone()
        .applyMatrix4(object.node.proxyGroup.matrixWorld)
        .getCenter();
      if (position[2] < cen.z) this.target.isForward = false;
      else this.target.isForward = true;
    }
  }

  followRotation(target, normal) {
    if (this.currRule.followRotation) {
      let _normal = normal;
      if (
        this.target.moveType === 13 ||
        this.target.moveType === 14 ||
        this.target.moveType === 9 ||
        this.target.moveType === 4 ||
        this.target.moveType === 6 ||
        this.target.moveType === 11 ||
        this.target.moveType === 10 ||
        this.target.moveType === 1 ||
        this.target.moveType === 8
      ) {
        if (this.target.isForward) {
          _normal = [0, 0, 1];
        } else {
          _normal = [0, 0, -1];
        }
      }
      target.node.proxyGroup.lookAt(
        target.node.proxyGroup.position.clone().addScaledVector(new Vector3().fromArray(_normal), 1)
      );
      target.node.proxyGroup.updateMatrixWorld(true);
      target.node.proxyGroup.dispatchEvent(_transformEvent);
    }
  }

  execute(object, addRayCast = true, addHighLight = true) {
    if (!this.rules[object.url]) {
      console.warn(`该对象未配置规则！`);
      if (addRayCast) this.addRayCastInclude();
      return;
    }
    this.currRule.object = object;
    this.currRule.moveType = Number(this.rules[object.url].moveType);

    this.currRule.adsorptionRule = this.rules[object.url].adsorptionRule;

    if (addRayCast) this.addRayCastInclude();
    if (addHighLight) this.addHighLights();
  }

  resetHighLights() {
    if (this.currRule && this.currRule.highLights) {
      this.currRule.highLights.forEach(el => {
        if (el.tempInstancedMesh) {
          el.tempInstancedMesh.material.dispose();
          el.tempInstancedMesh.geometry.dispose();
          el.tempInstancedMesh.removeFromParent();
        }
      });
    }
  }

  reset() {
    this.resetHighLights();
    this.currRule.highLights = null;
    this.currRule.hits = null;
    this.currRule.moveType = null;
    this.currRule.followRotation = null;
    this.currRule.multiple = null;
    this.currRule.adsorptionRule = null;
    this.currRule.object = null;

    this.tempMeshs = [];
  }
}
