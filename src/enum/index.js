/**
 * The projection type.
 *
 * @enum {string}
 * @readonly
 */
const ProjectionType = {
  /** Orthographic */ Orthographic: 'Orthographic',
  /** Perspective */ Perspective: 'Perspective'
};

/**
 * The view mode.
 *
 * @enum {string}
 * @readonly
 */
const ViewMode = {
  /** Top */ Top: 'Top',
  /** Bottom */ Bottom: 'Bottom',
  /** Left */ Left: 'Left',
  /** Right */ Right: 'Right',
  /** Front */ Front: 'Front',
  /** Back */ Back: 'Back'
};

export { ProjectionType, ViewMode };
