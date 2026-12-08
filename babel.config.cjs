const transformImportMetaHot = ({ types: t }) => ({
  visitor: {
    MemberExpression(path) {
      const { object, property, computed } = path.node;

      if (
        !computed &&
        t.isMetaProperty(object) &&
        t.isIdentifier(object.meta, { name: 'import' }) &&
        t.isIdentifier(object.property, { name: 'meta' }) &&
        t.isIdentifier(property, { name: 'hot' })
      ) {
        path.replaceWith(t.booleanLiteral(false));
      }
    },
  },
});

module.exports = (api) => {
  const isTest = api.env('test');

  return {
    presets: [
      [
        '@babel/preset-env',
        {
          targets: { node: 'current' },
          ...(isTest ? { modules: 'commonjs' } : {}),
        },
      ],
      ['@babel/preset-react', { runtime: 'automatic' }],
    ],
    plugins: isTest ? [transformImportMetaHot] : [],
  };
};