const { AwsCdkConstructLibrary } = require('projen/lib/awscdk');
const { NpmAccess } = require('projen/lib/javascript');

const CDK_VERSION = '2.169.0';
const project = new AwsCdkConstructLibrary({
  author: '@InfraTeam',
  authorAddress: 'bharat.parmar@smallcase.com',
  cdkVersion: `${CDK_VERSION}`,
  cdkVersionPinning: false,
  constructsVersion: '10.0.5',
  constructsVersionPinning: false,
  releaseWorkflow: true,
  defaultReleaseBranch: 'main',
  release: true,
  name: '@smallcase/cdk-eks-cluster-module',
  packageName: '@smallcase/cdk-eks-cluster-module',
  repositoryUrl: 'https://github.com/smallcase/cdk-eks-cluster-module.git',
  // cdkDependencies: [
  // ],
  tsconfig: {
    compilerOptions: {
      strictPropertyInitialization: false,
      esModuleInterop: true,
    },
  },
  context: {
    '@aws-cdk/core:newStyleStackSynthesis': true,
  },
  devDeps: [
    `aws-cdk-lib@${CDK_VERSION}`,
  ],
  peerDeps: [
    `aws-cdk-lib@${CDK_VERSION}`,
  ],
  python: {
    distName: 'cdk-eks-cluster-module',
    module: 'cdk_eks_cluster_module',
  },
  publishToGo: {
    gitUserName: 'sc-infra-bot',
    gitUserEmail: 'infra@smallcase.com',
    moduleName: 'github.com/smallcase/cdk-eks-cluster-module-go',
  },
  npmAccess: NpmAccess.PUBLIC,
  releaseToNpm: true,
  releaseEveryCommit: true,
  depsUpgrade: true,
  licensed: true, /* Indicates if a license should be added. */
  dependabot: false, /* Include dependabot configuration. */
  mergify: false, /* Adds mergify configuration. */
  pullRequestTemplate: true, /* Include a GitHub pull request template. */
  // cdkDependencies: undefined,        /* Which AWS CDK modules (those that start with "@aws-cdk/") does this library require when consumed? */
  // cdkTestDependencies: undefined,    /* AWS CDK modules required for testing. */
  // deps: [],                          /* Runtime dependencies of this module. */
  // description: undefined,            /* The description is just a string that helps people understand the purpose of the package. */
  // devDeps: [],                       /* Build dependencies for this module. */
  // packageName: undefined,            /* The "name" in package.json. */
  // projectType: ProjectType.UNKNOWN,  /* Which type of project this is (library/app). */
  // release: undefined,                /* Add release management to this project. */
});
const common_exclude = ['cdk.out', 'src/onboard.json', 'cdk.context.json', 'image', 'yarn-error.log', 'coverage', '.vscode', '.DS_Store'];
project.gitignore.exclude(...common_exclude);
project.npmignore.exclude(...common_exclude);
// Pin GitHub Actions to commit SHAs (org GitHub Actions security rollout).
// projen writes these into every generated workflow.
const ACTION_PINS = {
  'actions/checkout': 'd23441a48e516b6c34aea4fa41551a30e30af803', // v6.1.0
  'actions/download-artifact': '37930b1c2abaa49bbe596cd826c3c89aef350131', // v7.0.0
  'actions/setup-go': '924ae3a1cded613372ab5595356fb5720e22ba16', // v6.5.0
  'actions/setup-node': '249970729cb0ef3589644e2896645e5dc5ba9c38', // v6.5.0
  'actions/setup-python': '6d4fd22b20465ccc0f7354476588e8df7c9ca0e0', // v7.1.0
  'actions/upload-artifact': 'b7c566a772e6b6bfb58ed0dc250532a479d7789f', // v6.0.0
  'amannn/action-semantic-pull-request': '2252a14e810aa9b85c2d560bd7070c802206ecf6', // v6.1.2
  'peter-evans/create-pull-request': '3ffccacd46053766916f087ce41d627c0b8cf2d1', // v8.1.3
};
for (const [action, sha] of Object.entries(ACTION_PINS)) {
  project.github?.actions.set(action, `${action}@${sha}`);
}

// jsii-pacmak's python build breaks on the newest Python that `3.x` resolves to
// (TypeError: HelpFormatter.__init__() got an unexpected keyword argument 'color'),
// so pin the Python used to package and publish the python artifact.
const PYTHON_VERSION = '3.13';
for (const [workflow, job] of [['build', 'package-python'], ['release', 'release_pypi']]) {
  const file = project.github?.tryFindWorkflow(workflow)?.file;
  file?.addOverride(`jobs.${job}.steps.1.with.python-version`, PYTHON_VERSION);
}

// GitHub blocks `pull_request_target` on public repositories by default, so run the
// PR title lint on `pull_request` instead (it only reads the PR title).
const prLint = project.github?.tryFindWorkflow('pull-request-lint')?.file;
prLint?.addOverride('on.pull_request', {
  types: ['labeled', 'opened', 'synchronize', 'reopened', 'ready_for_review', 'edited'],
});
prLint?.addDeletionOverride('on.pull_request_target');

project.synth();
