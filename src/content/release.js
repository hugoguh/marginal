/* What players can choose in this release. Everything else stays in the code, tested, and waits here.
   characters: 'all', or a list of ids such as ['child', 'chair', 'walker']. errands: a list of ids.
   share: the button on the end screen that makes a picture of the walk.
   version: the one in package.json. news: what players notice, newest first, three at most, listed in How to play.
   Each version needs a line under `news` in every language. */
export const RELEASE = {
  version: '0.6.1',
  news: ['0.6.1', '0.6.0', '0.5.5'],
  characters: ['child', 'chair', 'pregnant', 'elder', 'parent', 'walker', 'judge', 'pilar', 'surfer', 'bike', 'family', 'santa'],
  errands: ['bakery'],
  share: false,
};
